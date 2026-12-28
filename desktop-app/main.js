"use strict";
const { app, BrowserWindow, ipcMain, dialog, shell, Tray, Menu, nativeImage } = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");
const dgram = require("dgram");
const http = require("http");
const https = require("https");
const net = require("net");
const { spawn } = require("child_process");

// 避免部分 Intel Mac / macOS 下 Chromium 33 SkiaGraphite 合成块在输入框聚焦时出现灰块撕裂
if (process.platform === "darwin") {
  app.commandLine.appendSwitch("disable-features", "SkiaGraphite");
}

const CONFIG_PATH = path.join(app.getPath("userData"), "opdb-client-config.json");
const DISCOVERY_PORT = 41234;
const DISCOVERY_MAGIC = "OPENPRODUCTDB_DISCOVER_V1";
// GitHub Releases 在线检查更新开关（私有仓库期间默认关闭，公开后置为 true 并填写 owner/repo）
const GITHUB_UPDATE_CONFIG = { enabled: false, repo: "" };

let mainWin = null;
let serverDlg = null;
let tray = null;
let isQuitting = false;
let handlingAutoReinstall = false;
let builtinServerProc = null;
let builtinServerUrl = "";
let builtinServerStderr = "";

function loadConfig() {
  try {
    const d = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
    return Object.assign({ serverUrl: "", language: "zh-CN", darkTitleBar: false }, d);
  } catch (e) {
    return { serverUrl: "", language: "zh-CN", darkTitleBar: false };
  }
}
function saveConfig(cfg) {
  const prev = loadConfig();
  const nextLang = (cfg && cfg.language) ? cfg.language : prev.language;
  const nextDark = (cfg && typeof cfg.darkTitleBar === "boolean") ? cfg.darkTitleBar : prev.darkTitleBar;
  fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
  fs.writeFileSync(CONFIG_PATH, JSON.stringify({
    serverUrl: String((cfg && cfg.serverUrl) || "").trim().replace(/\/+$/, ""),
    language: nextLang === "en" ? "en" : "zh-CN",
    darkTitleBar: !!nextDark
  }, null, 2), "utf8");
}

function checkHealth(baseUrl, timeoutMs) {
  return new Promise(resolve => {
    if (!baseUrl) return resolve(false);
    try {
      const parsed = new URL(baseUrl.replace(/\/+$/, "") + "/api/health");
      const cli = parsed.protocol === "https:" ? https : http;
      const req = cli.get(parsed.href, { timeout: timeoutMs || 1400 }, res => {
        let raw = "";
        res.on("data", c => { raw += c; });
        res.on("end", () => {
          if (res.statusCode !== 200) return resolve(false);
          try {
            const j = JSON.parse(raw);
            resolve(!!(j && j.ok && j.tableId === "openproductdb"));
          } catch (e) {
            resolve(true);
          }
        });
      });
      req.on("error", () => resolve(false));
      req.on("timeout", () => { req.destroy(); resolve(false); });
    } catch (e) {
      resolve(false);
    }
  });
}

function getBroadcastTargets() {
  const targets = new Set(["255.255.255.255"]);
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(name => {
    (nets[name] || []).forEach(n => {
      if (n.family !== "IPv4" || n.internal || !n.netmask) return;
      const ipParts = n.address.split(".").map(Number);
      const maskParts = n.netmask.split(".").map(Number);
      if (ipParts.length === 4 && maskParts.length === 4) {
        targets.add(ipParts.map((p, i) => (p | (~maskParts[i] & 255))).join("."));
      }
    });
  });
  return Array.from(targets);
}

function discoverServers(timeoutMs) {
  const wait = Number(timeoutMs) || 1600;
  return new Promise(async resolve => {
    const found = new Map();
    // 1. 优先检查本机 localhost:8080（适配在共享主机或开发机本机直接打开客户端）
    if (await checkHealth("http://127.0.0.1:8080", 500)) {
      found.set("http://127.0.0.1:8080", {
        url: "http://127.0.0.1:8080",
        ip: "127.0.0.1",
        port: 8080,
        hostname: os.hostname() + "（本机服务）"
      });
    }
    // 2. UDP 41234 广播自动发现局域网服务端
    let done = false;
    let sock;
    const finish = () => {
      if (done) return;
      done = true;
      try { if (sock) sock.close(); } catch (e) {}
      resolve(Array.from(found.values()));
    };
    try {
      sock = dgram.createSocket("udp4");
      sock.on("error", finish);
      sock.on("message", (msg, rinfo) => {
        try {
          const d = JSON.parse(String(msg || ""));
          if (!d || d.magic !== "OPENPRODUCTDB_HOST_V1") return;
          const port = Number(d.port) || 8080;
          const ip = rinfo.address || (Array.isArray(d.ips) && d.ips[0]) || "";
          if (!ip) return;
          const url = "http://" + ip + ":" + port;
          if (!found.has("http://127.0.0.1:" + port) || ip !== "127.0.0.1") {
            found.set(url, {
              url,
              ip,
              port,
              hostname: d.hostname || ip,
              version: d.version || "0.0.27"
            });
          }
        } catch (e) {}
      });
      sock.bind(0, () => {
        try {
          sock.setBroadcast(true);
          const buf = Buffer.from(DISCOVERY_MAGIC);
          const targets = getBroadcastTargets();
          const burst = () => targets.forEach(t => { try { sock.send(buf, DISCOVERY_PORT, t); } catch (e) {} });
          burst();
          setTimeout(burst, 350);
        } catch (e) {}
      });
      setTimeout(finish, wait);
    } catch (e) {
      finish();
    }
  });
}

function updateTrayMenu() {
  if (!tray) return;
  const cfg = loadConfig();
  const activeUrl = builtinServerUrl || cfg.serverUrl || "";
  const menu = Menu.buildFromTemplate([
    { label: activeUrl ? ("已连接：" + activeUrl) : "OpenProductDB 客户端", enabled: false },
    { type: "separator" },
    {
      label: "显示主窗口",
      click: () => {
        if (!mainWin || mainWin.isDestroyed()) createMainWindow();
        else { mainWin.show(); mainWin.focus(); }
      }
    },
    { label: "切换服务端地址…", click: () => openServerDialog(false) },
    {
      label: "使用本机内置服务",
      click: async () => {
        saveConfig({ serverUrl: "" });
        await connectAndLoadWorkspace();
      }
    },
    { type: "separator" },
    {
      label: "退出软件",
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setContextMenu(menu);
}

function ensureTray() {
  if (tray) { updateTrayMenu(); return; }
  try {
    const iconPath = path.join(__dirname, "icon.png");
    let img = nativeImage.createFromPath(iconPath);
    if (!img.isEmpty()) img = img.resize({ width: 18, height: 18 });
    tray = new Tray(img);
    tray.setToolTip("OpenProductDB");
    tray.on("click", () => {
      if (!mainWin || mainWin.isDestroyed()) createMainWindow();
      else if (mainWin.isVisible()) mainWin.focus();
      else { mainWin.show(); mainWin.focus(); }
    });
    updateTrayMenu();
  } catch (e) {}
}

function getBuiltinServerPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "server", "server.js")
    : path.join(__dirname, "..", "server.js");
}

function findLegacyServerPaths() {
  const home = os.homedir();
  const exeDir = path.dirname(process.execPath);
  const candidateRoots = [
    path.resolve(exeDir),
    path.resolve(exeDir, ".."),
    path.resolve(exeDir, "..", ".."),
    path.resolve(exeDir, "..", "..", ".."),
    path.join(home, "Desktop", "OpenProductDB"),
    path.join(home, "Downloads", "OpenProductDB"),
    path.join(home, "Documents", "OpenProductDB"),
    path.join(home, "Documents", "Antigravity", "OpenProductDB"),
    path.join(home, "OpenProductDB")
  ];
  if (process.platform === "win32") {
    candidateRoots.push("D:\\OpenProductDB", "C:\\OpenProductDB", "E:\\OpenProductDB");
  }
  if (!app.isPackaged) {
    candidateRoots.unshift(path.resolve(__dirname, ".."));
  }
  const seen = new Set();
  const dataDirs = [];
  const cfgFiles = [];
  for (const rootDir of candidateRoots) {
    const resolved = path.resolve(rootDir);
    if (seen.has(resolved)) continue;
    seen.add(resolved);
    const dataPath = path.join(resolved, "data");
    if (fs.existsSync(dataPath)) dataDirs.push(dataPath);
    const cfgPath = path.join(resolved, "storage-config.json");
    if (fs.existsSync(cfgPath)) cfgFiles.push(cfgPath);
  }
  return { dataDirs, cfgFiles };
}

function findFreePort(preferredPort) {
  const tryListen = p => new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.once("error", err => reject(err));
    srv.listen(p, "0.0.0.0", () => {
      const addr = srv.address();
      const chosen = addr && typeof addr === "object" ? addr.port : p;
      srv.close(() => resolve(chosen));
    });
  });
  return tryListen(preferredPort || 8080).catch(() => tryListen(0));
}

function stopBuiltinServer() {
  if (!builtinServerProc) return;
  const proc = builtinServerProc;
  builtinServerProc = null;
  builtinServerUrl = "";
  try {
    if (!proc.killed) proc.kill("SIGTERM");
  } catch (e) {}
}

async function startBuiltinServer() {
  if (builtinServerProc && builtinServerUrl && await checkHealth(builtinServerUrl, 800)) {
    return builtinServerUrl;
  }
  stopBuiltinServer();
  const serverPath = getBuiltinServerPath();
  if (!fs.existsSync(serverPath)) {
    throw new Error("内置服务端文件缺失：" + serverPath + "\n请重新安装最新版本 OpenProductDB。");
  }
  const port = await findFreePort(8080);
  const targetUrl = "http://127.0.0.1:" + port;
  builtinServerStderr = "";

  const legacy = findLegacyServerPaths();
  const env = Object.assign({}, process.env, {
    ELECTRON_RUN_AS_NODE: "1",
    PORT: String(port)
  });
  if (legacy.dataDirs.length > 0 && !env.OPDB_LEGACY_DATA_DIR) {
    env.OPDB_LEGACY_DATA_DIR = legacy.dataDirs.join(path.delimiter);
  }
  if (legacy.cfgFiles.length > 0 && !env.OPDB_LEGACY_STORAGE_CONFIG_FILE) {
    env.OPDB_LEGACY_STORAGE_CONFIG_FILE = legacy.cfgFiles.join(path.delimiter);
  }
  // 不硬传 DATA_DIR，由 server.js 自行按 DATA_DIR > USER_DATA_HOME/storage-config.json > USER_DATA_HOME 解析
  delete env.DATA_DIR;

  let exitedEarly = false;
  let exitCode = null;
  const proc = spawn(process.execPath, [serverPath], {
    env,
    cwd: path.dirname(serverPath),
    stdio: ["ignore", "pipe", "pipe"]
  });
  builtinServerProc = proc;

  const appendLog = chunk => {
    builtinServerStderr = (builtinServerStderr + String(chunk || "")).slice(-4000);
  };
  if (proc.stderr) proc.stderr.on("data", appendLog);
  if (proc.stdout) proc.stdout.on("data", appendLog);
  proc.on("exit", code => {
    exitedEarly = true;
    exitCode = code;
    if (builtinServerProc === proc) {
      builtinServerProc = null;
      builtinServerUrl = "";
    }
  });
  proc.on("error", err => {
    exitedEarly = true;
    appendLog("\n" + (err && err.message ? err.message : err));
  });

  const deadline = Date.now() + 10000;
  while (Date.now() < deadline) {
    if (exitedEarly) {
      throw new Error("内置服务端进程异常退出（退出码 " + exitCode + "）：\n" + (builtinServerStderr.trim() || "无详细日志"));
    }
    if (await checkHealth(targetUrl, 450)) {
      builtinServerUrl = targetUrl;
      return targetUrl;
    }
    await new Promise(r => setTimeout(r, 200));
  }
  stopBuiltinServer();
  throw new Error("内置服务端启动超时（端口 " + port + "）：\n" + (builtinServerStderr.trim() || "健康检查未通过"));
}

async function resolveTargetServer() {
  const cfg = loadConfig();
  if (cfg.serverUrl && await checkHealth(cfg.serverUrl, 1600)) {
    return cfg.serverUrl;
  }
  const found = await discoverServers(1600);
  if (found.length > 0) {
    saveConfig({ serverUrl: found[0].url });
    return found[0].url;
  }
  return await startBuiltinServer();
}

async function connectAndLoadWorkspace() {
  let target = "";
  try {
    target = await resolveTargetServer();
  } catch (e) {
    dialog.showErrorBox("OpenProductDB 启动失败", (e && e.message) ? e.message : String(e));
    openServerDialog(true);
    return;
  }
  updateTrayMenu();
  if (!target) {
    openServerDialog(true);
    return;
  }
  if (!mainWin || mainWin.isDestroyed()) {
    createMainWindow(target);
  } else {
    mainWin.loadURL(target.replace(/\/+$/, "") + "/?app=desktop");
    if (!mainWin.isVisible()) mainWin.show();
  }
}

// macOS 原生应用菜单：随软件语言设置同步中英文，默认简体中文
function buildAppMenu(lang) {
  const zh = lang !== "en";
  const t = zh ? {
    about: "关于", settings: "设置…",
    hide: "隐藏", hideOthers: "隐藏其他", showAll: "显示全部", quit: "退出",
    file: "文件", close: "关闭窗口",
    edit: "编辑", undo: "撤销", redo: "重做", cut: "剪切", copy: "拷贝", paste: "粘贴",
    pasteAndMatchStyle: "粘贴并匹配样式", delete: "删除", selectAll: "全选",
    substitutions: "替换", showSubstitutions: "显示替换项", smartQuotes: "智能引号",
    smartDashes: "智能破折号", textReplacement: "文本替换",
    speech: "语音", startSpeaking: "开始朗读", stopSpeaking: "停止朗读",
    view: "显示", reload: "重新载入", forceReload: "强制重新载入",
    devtools: "切换开发者工具", resetZoom: "实际大小", zoomIn: "放大", zoomOut: "缩小",
    fullscreen: "进入全屏",
    window: "窗口", minimize: "最小化", zoomWin: "缩放", front: "全部置于最前",
    help: "帮助"
  } : {
    about: "About", settings: "Settings…",
    hide: "Hide", hideOthers: "Hide Others", showAll: "Show All", quit: "Quit",
    file: "File", close: "Close Window",
    edit: "Edit", undo: "Undo", redo: "Redo", cut: "Cut", copy: "Copy", paste: "Paste",
    pasteAndMatchStyle: "Paste and Match Style", delete: "Delete", selectAll: "Select All",
    substitutions: "Substitutions", showSubstitutions: "Show Substitutions", smartQuotes: "Smart Quotes",
    smartDashes: "Smart Dashes", textReplacement: "Text Replacement",
    speech: "Speech", startSpeaking: "Start Speaking", stopSpeaking: "Stop Speaking",
    view: "View", reload: "Reload", forceReload: "Force Reload",
    devtools: "Toggle Developer Tools", resetZoom: "Actual Size", zoomIn: "Zoom In", zoomOut: "Zoom Out",
    fullscreen: "Enter Full Screen",
    window: "Window", minimize: "Minimize", zoomWin: "Zoom", front: "Bring All to Front",
    help: "Help"
  };
  return Menu.buildFromTemplate([
    {
      label: app.getName(),
      submenu: [
        { label: t.about, role: "about" },
        { type: "separator" },
        { label: t.hide, role: "hide" },
        { label: t.hideOthers, role: "hideOthers" },
        { label: t.showAll, role: "unhide" },
        { type: "separator" },
        { label: t.quit, role: "quit" }
      ]
    },
    { label: t.file, submenu: [ { label: t.close, role: "close" } ] },
    {
      label: t.edit,
      submenu: [
        { label: t.undo, role: "undo" },
        { label: t.redo, role: "redo" },
        { type: "separator" },
        { label: t.cut, role: "cut" },
        { label: t.copy, role: "copy" },
        { label: t.paste, role: "paste" },
        { label: t.pasteAndMatchStyle, role: "pasteAndMatchStyle" },
        { label: t.delete, role: "delete" },
        { label: t.selectAll, role: "selectAll" },
        { type: "separator" },
        {
          label: t.substitutions, role: "substitutions",
          submenu: [
            { label: t.showSubstitutions, role: "showSubstitutions" },
            { type: "separator" },
            { label: t.smartQuotes, role: "toggleSmartQuotes" },
            { label: t.smartDashes, role: "toggleSmartDashes" },
            { label: t.textReplacement, role: "toggleTextReplacement" }
          ]
        },
        {
          label: t.speech, role: "speech",
          submenu: [
            { label: t.startSpeaking, role: "startSpeaking" },
            { label: t.stopSpeaking, role: "stopSpeaking" }
          ]
        }
      ]
    },
    {
      label: t.view,
      submenu: [
        { label: t.reload, role: "reload" },
        { label: t.forceReload, role: "forceReload" },
        { label: t.devtools, role: "toggleDevtools" },
        { type: "separator" },
        { label: t.resetZoom, role: "resetZoom" },
        { label: t.zoomIn, role: "zoomIn" },
        { label: t.zoomOut, role: "zoomOut" },
        { type: "separator" },
        { label: t.fullscreen, role: "togglefullscreen" }
      ]
    },
    {
      label: t.window,
      submenu: [
        { label: t.minimize, role: "minimize" },
        { label: t.zoomWin, role: "zoom" },
        { type: "separator" },
        { label: t.front, role: "front" }
      ]
    },
    { label: t.help, submenu: [ { label: t.about, role: "about" } ] }
  ]);
}

function createMainWindow(initialUrl) {
  const isMac = process.platform === "darwin";
  const isWin = process.platform === "win32";
  const darkTitleBar = loadConfig().darkTitleBar === true;
  mainWin = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    backgroundColor: "#F5F5F7",
    title: "OpenProductDB",
    titleBarStyle: isMac ? "hiddenInset" : (isWin ? "hidden" : "default"),
    titleBarOverlay: isWin ? {
      color: darkTitleBar ? "#1C1C1E" : "#FFFFFF",
      symbolColor: darkTitleBar ? "#F5F5F7" : "#1F2428",
      height: 59
    } : undefined,
    trafficLightPosition: isMac ? { x: 14, y: 14 } : undefined,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  mainWin.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
  mainWin.on("closed", () => { mainWin = null; });
  if (initialUrl) {
    mainWin.loadURL(initialUrl.replace(/\/+$/, "") + "/?app=desktop");
  }
}

function openServerDialog(exitIfEmpty) {
  if (serverDlg && !serverDlg.isDestroyed()) { serverDlg.focus(); return; }
  const isMac = process.platform === "darwin";
  serverDlg = new BrowserWindow({
    parent: (mainWin && mainWin.isVisible()) ? mainWin : undefined,
    modal: !!(mainWin && mainWin.isVisible()),
    width: 480,
    height: isMac ? 450 : 430,
    resizable: false,
    minimizable: false,
    maximizable: false,
    backgroundColor: "#FFFFFF",
    titleBarStyle: isMac ? "hiddenInset" : "default",
    trafficLightPosition: isMac ? { x: 14, y: 14 } : undefined,
    title: "连接 OpenProductDB 服务端",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  serverDlg.setMenuBarVisibility(false);
  serverDlg.loadFile(path.join(__dirname, "mode-dialog.html"));
  serverDlg.on("closed", () => {
    serverDlg = null;
    if (exitIfEmpty && (!mainWin || mainWin.isDestroyed())) {
      isQuitting = true;
      app.quit();
    }
  });
}

function shEsc(s) {
  return "'" + String(s || "").replace(/'/g, "'\\''") + "'";
}
function triggerMacAutoReinstall(mountPoint, mountedAppPath) {
  if (handlingAutoReinstall || !app.isPackaged || process.platform !== "darwin") return;
  if (process.execPath.startsWith("/Volumes/")) return;
  const currentAppBundle = path.resolve(process.execPath, "..", "..", "..");
  if (!currentAppBundle.endsWith(".app") || !fs.existsSync(mountedAppPath)) return;
  handlingAutoReinstall = true;
  const scriptPath = path.join(os.tmpdir(), "opdb-reinstall-" + Date.now() + ".sh");
  const script = [
    "#!/bin/sh",
    "PID=" + process.pid,
    "while kill -0 $PID 2>/dev/null; do sleep 0.2; done",
    "sleep 0.3",
    "ditto " + shEsc(mountedAppPath) + " " + shEsc(currentAppBundle) + " || exit 1",
    "hdiutil detach " + shEsc(mountPoint) + " -quiet >/dev/null 2>&1 || true",
    "open -a " + shEsc(currentAppBundle),
    "rm -f " + shEsc(scriptPath)
  ].join("\n") + "\n";
  try {
    fs.writeFileSync(scriptPath, script, { mode: 0o755 });
    const child = spawn("/bin/sh", [scriptPath], { detached: true, stdio: "ignore" });
    child.unref();
    isQuitting = true;
    app.quit();
  } catch (e) {
    handlingAutoReinstall = false;
  }
}

function startMacDmgWatcher() {
  if (!app.isPackaged || process.platform !== "darwin" || process.execPath.startsWith("/Volumes/")) return;
  const listMountedDmgDirs = () => {
    try {
      return fs.readdirSync("/Volumes")
        .filter(n => n.startsWith("OpenProductDB"))
        .map(n => path.join("/Volumes", n));
    } catch (e) { return []; }
  };
  const knownAtStart = new Set(listMountedDmgDirs());
  const checkNewDmg = () => {
    if (handlingAutoReinstall) return;
    for (const mp of listMountedDmgDirs()) {
      if (knownAtStart.has(mp)) continue;
      const appInVol = path.join(mp, "OpenProductDB.app");
      if (fs.existsSync(appInVol)) {
        triggerMacAutoReinstall(mp, appInVol);
        return;
      }
    }
  };
  try {
    const watcher = fs.watch("/Volumes", () => setTimeout(checkNewDmg, 450));
    if (watcher.unref) watcher.unref();
  } catch (e) {}
  setInterval(checkNewDmg, 2500).unref();
}

ipcMain.handle("desktop:get-update-config", () => GITHUB_UPDATE_CONFIG);
ipcMain.handle("desktop:get-config", () => loadConfig());
ipcMain.handle("desktop:set-language", (_ev, lang) => {
  const normalized = lang === "en" ? "en" : "zh-CN";
  saveConfig({ language: normalized });
  if (process.platform === "darwin") Menu.setApplicationMenu(buildAppMenu(normalized));
  return normalized;
});
ipcMain.handle("desktop:set-titlebar-theme", (_ev, opts) => {
  const dark = !!(opts && opts.dark);
  saveConfig({ darkTitleBar: dark });
  if (process.platform === "win32" && mainWin && !mainWin.isDestroyed()) {
    mainWin.setTitleBarOverlay({
      color: dark ? "#1C1C1E" : "#FFFFFF",
      symbolColor: dark ? "#F5F5F7" : "#1F2428",
      height: 59
    });
  }
  return true;
});
ipcMain.handle("desktop:open-mode-dialog", () => { openServerDialog(false); return true; });
ipcMain.handle("desktop:discover-hosts", () => discoverServers(1800));
ipcMain.handle("desktop:pick-data-dir", async (_ev, currentPath) => {
  const pick = await dialog.showOpenDialog(mainWin || undefined, {
    title: "选择服务端数据存储目录（支持本机磁盘、移动硬盘或 NAS 映射目录）",
    defaultPath: currentPath || os.homedir(),
    properties: ["openDirectory", "createDirectory"]
  });
  if (pick.canceled || !pick.filePaths || !pick.filePaths[0]) return { canceled: true };
  return { canceled: false, path: path.resolve(pick.filePaths[0]) };
});
ipcMain.handle("desktop:open-local-path", async (_ev, dirPath) => {
  if (!dirPath || !fs.existsSync(dirPath)) return false;
  await shell.openPath(dirPath);
  return true;
});
ipcMain.handle("desktop:save-config", async (_ev, next) => {
  let url = String((next && (next.serverUrl || next.hostUrl)) || "").trim().replace(/\/+$/, "");
  if (!url) throw new Error("请输入或搜索服务端地址，例如 http://192.168.1.100:8080");
  if (!/^https?:\/\//i.test(url)) url = "http://" + url;
  const ok = await checkHealth(url, 3000);
  if (!ok) {
    throw new Error("无法连接到该服务端地址，请确认公司服务端已启动且在同一局域网内");
  }
  const merged = { serverUrl: url };
  saveConfig(merged);
  updateTrayMenu();
  if (serverDlg && !serverDlg.isDestroyed()) serverDlg.close();
  if (!mainWin || mainWin.isDestroyed()) {
    createMainWindow(url);
  } else {
    mainWin.loadURL(url + "/?app=desktop");
    if (!mainWin.isVisible()) mainWin.show();
  }
  return merged;
});

const gotSingleLock = app.requestSingleInstanceLock();
if (!gotSingleLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWin || mainWin.isDestroyed()) connectAndLoadWorkspace();
    else {
      if (mainWin.isMinimized()) mainWin.restore();
      mainWin.show();
      mainWin.focus();
    }
  });
}

app.whenReady().then(() => {
  if (!gotSingleLock) return;
  if (process.platform === "darwin") Menu.setApplicationMenu(buildAppMenu(loadConfig().language));
  startMacDmgWatcher();
  ensureTray();
  connectAndLoadWorkspace();
  app.on("activate", () => {
    if (!mainWin || mainWin.isDestroyed()) connectAndLoadWorkspace();
    else { mainWin.show(); mainWin.focus(); }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("before-quit", () => {
  isQuitting = true;
  stopBuiltinServer();
});
app.on("will-quit", () => {
  stopBuiltinServer();
});
