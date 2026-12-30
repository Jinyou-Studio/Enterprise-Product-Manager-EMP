"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
"use strict";
const electron_1 = require("electron");
const path = require("path");
const fs = require("fs");
const os = require("os");
const dgram = require("dgram");
const http = require("http");
const https = require("https");
const net = require("net");
const child_process_1 = require("child_process");
const AI_QUICK = require("./ai-quick-lib");
// 避免部分 Intel Mac / macOS 下 Chromium 33 SkiaGraphite 合成块在输入框聚焦时出现灰块撕裂
if (process.platform === "darwin") {
    electron_1.app.commandLine.appendSwitch("disable-features", "SkiaGraphite");
}
// 修复部分 Windows 机器（安装安全软件 / 虚拟机 / 无独立显卡）上 Chromium 沙箱初始化失败，
// 双击后窗口还没出现进程就以异常代码 0x80000003 闪退的问题。
// 必须在 app ready 与创建窗口之前追加；通过快捷方式已带同参数启动时重复传入无副作用。
if (process.platform === "win32") {
    electron_1.app.commandLine.appendSwitch("no-sandbox");
    electron_1.app.commandLine.appendSwitch("disable-gpu-sandbox");
}
const CONFIG_PATH = path.join(electron_1.app.getPath("userData"), "emp-client-config.json");
const STARTUP_LOG = path.join(electron_1.app.getPath("userData"), "emp-startup.log");
function errText(e) {
    if (e && typeof e === "object" && "stack" in e)
        return String(e.stack);
    return String(e);
}
function writeStartupLog(msg) {
    try {
        fs.mkdirSync(path.dirname(STARTUP_LOG), { recursive: true });
        fs.appendFileSync(STARTUP_LOG, "[" + new Date().toISOString() + "] " + String(msg || "") + "\n", "utf8");
    }
    catch (e) { }
}
// 尽早落一条启动日志：即便后面在窗口出现前闪退，也能从 %APPDATA% 下的 emp-startup.log 看出进程跑到了哪一步
writeStartupLog("进程启动：" + process.platform + "/" + process.arch + " 参数=" + process.argv.slice(1).join(" "));
process.on("uncaughtException", (err) => {
    writeStartupLog("主进程未捕获异常：" + errText(err));
});
process.on("unhandledRejection", (err) => {
    writeStartupLog("主进程未处理 Promise 拒绝：" + errText(err));
});
electron_1.app.on("child-process-gone", (_ev, details) => {
    try {
        writeStartupLog("子进程退出：type=" + (details && details.type) + " reason=" + (details && details.reason) + " exitCode=" + (details && details.exitCode));
    }
    catch (e) { }
});
const DISCOVERY_PORT = 41234;
const DISCOVERY_MAGIC = "EMP_DISCOVER_V1";
// 窗口 / 托盘图标：Windows、Linux 用满画布版本（与其他软件图标等大），macOS 用带留白的标准版
const APP_ICON_PATH = path.join(__dirname, process.platform === "darwin" ? "icon.png" : "icon-win.png");
// 无界面共享主机模式：同一个安装包通过 --host-service 启动，不显示登录页与业务界面
const HOST_SERVICE_MODE = process.argv.includes("--host-service") || process.env.EMP_ROLE === "headless_host";
const HOST_SILENT = process.argv.includes("--silent");
// GitHub Releases 在线检查更新开关（私有仓库期间默认关闭，公开后置为 true 并填写 owner/repo）
const GITHUB_UPDATE_CONFIG = { enabled: false, repo: "" };
// ---------------------------------------------------------------------------
// 局域网共享协议（Agent A 冻结）：唯一真源 shared/lan-protocol.json，
// 桌面端只读取它，不另造同义状态词 / 文案。scripts/check-lan.py 强制校验一致性。
// ---------------------------------------------------------------------------
const LAN_PROTOCOL_VERSION = 1;
function lanProtocolFiles() {
    const packaged = process.resourcesPath ? path.join(process.resourcesPath, "server", "lan-protocol.json") : "";
    return [packaged, path.join(__dirname, "..", "shared", "lan-protocol.json")].filter(Boolean);
}
function loadLanProtocol() {
    for (const f of lanProtocolFiles()) {
        try {
            const j = JSON.parse(fs.readFileSync(f, "utf8"));
            if (j && j.protocolVersion === LAN_PROTOCOL_VERSION && j.messages)
                return j;
        }
        catch (e) { }
    }
    // 极端情况下协议文件缺失：退化为最小可用映射，仍不把连接失败统一显示为技术报错
    return {
        protocolVersion: LAN_PROTOCOL_VERSION, discoveryMagic: DISCOVERY_MAGIC,
        replyMagic: "EMP_HOST_V1", discoveryPort: DISCOVERY_PORT,
        states: [], healthStages: [], errorCodes: [], roles: [],
        healthMessages: {},
        messages: {
            waiting_host: { title: "等待共享服务器开机，自动重试中", detail: "恢复后自动连接。", code: "HOST_NOT_FOUND", category: "host" },
            host_starting: { title: "共享服务器正在启动", detail: "就绪后自动进入工作台。", code: "HOST_DB_STARTING", category: "host" },
            version_incompatible: { title: "共享服务器版本与客户端不兼容，请升级", detail: "请升级客户端。", code: "HOST_VERSION_INCOMPATIBLE", category: "host" },
            pairing_required: { title: "需要业务操作员或管理员配对", detail: "请联系管理员。", code: "HOST_PAIRING_REQUIRED", category: "host" },
            multiple_hosts: { title: "发现多个共享服务器，请选择", detail: "请选定唯一共享服务器。", code: "MULTIPLE_HOSTS", category: "host" },
            network_isolated: { title: "当前网络隔离了设备，请扫码配对或使用管理员地址", detail: "请用兜底方式连接。", code: "NETWORK_ISOLATED", category: "local" },
            local_no_network: { title: "本机没有网络", detail: "请连接网络后重试。", code: "LOCAL_NO_NETWORK", category: "local" },
            local_no_permission: { title: "本机未授予本地网络权限", detail: "请在系统设置中允许。", code: "LOCAL_NO_LAN_PERMISSION", category: "local" },
            local_discovery_disabled: { title: "本机发现能力被禁用", detail: "可使用扫码配对或管理员地址。", code: "LOCAL_DISCOVERY_DISABLED", category: "local" },
            connected: { title: "已连接共享服务器", detail: "", code: "NONE", category: "none" },
            discovering: { title: "正在寻找共享服务器", detail: "", code: "NONE", category: "none" },
            connecting: { title: "已找到共享服务器，正在连接", detail: "", code: "NONE", category: "none" },
            candidate_found: { title: "已找到共享服务器，正在连接", detail: "", code: "NONE", category: "none" }
        }
    };
}
const LAN_PROTO = loadLanProtocol();
let lanState = "self_check";
function lanMessage(state) {
    return LAN_PROTO.messages[state] || { title: "正在寻找共享服务器", detail: "", code: "NONE", category: "none" };
}
function setLanState(state, extra) {
    lanState = state;
    const msg = lanMessage(state);
    const ev = Object.assign({
        state, code: msg.code, category: msg.category, title: msg.title, detail: msg.detail
    }, extra || {});
    try {
        electron_1.BrowserWindow.getAllWindows().forEach(w => {
            if (!w.isDestroyed() && w.webContents)
                w.webContents.send("desktop:lan-state", ev);
        });
    }
    catch (e) { }
    writeStartupLog("LAN state=" + state + " code=" + ev.code + (ev.url ? " url=" + ev.url : ""));
    return ev;
}
/** 本机自检：网络 / 本地网络权限 / 发现能力（基线 §6 客户端启动流程第 1 步） */
function lanSelfCheck() {
    const nets = os.networkInterfaces();
    let networkReady = false;
    Object.keys(nets).forEach(k => (nets[k] || []).forEach(n => {
        if (n.family === "IPv4" && !n.internal)
            networkReady = true;
    }));
    const lanPermission = networkReady; // macOS 本地网络权限由系统弹窗授予；失败会在发现阶段降级
    let discoveryAvailable = true;
    try {
        const probe = dgram.createSocket("udp4");
        probe.on("error", () => { });
        probe.bind(0, () => { try {
            probe.close();
        }
        catch (e) { } });
    }
    catch (e) {
        discoveryAvailable = false;
    }
    const state = !networkReady ? "local_no_network"
        : (!lanPermission ? "local_no_permission"
            : (!discoveryAvailable ? "local_discovery_disabled" : "self_check"));
    const code = !networkReady ? "LOCAL_NO_NETWORK"
        : (!lanPermission ? "LOCAL_NO_LAN_PERMISSION"
            : (!discoveryAvailable ? "LOCAL_DISCOVERY_DISABLED" : "NONE"));
    return { networkReady, lanPermission, discoveryAvailable, state, code };
}
/** 多主机选择/锁定规则：绝不静默选一个写入（基线 §4 / §9） */
function selectCandidate(list) {
    if (!list || !list.length)
        return null;
    const cfg = loadConfig();
    if (cfg.lockedInstanceId) {
        const locked = list.find(h => h.instanceId === cfg.lockedInstanceId);
        if (locked)
            return locked;
        setLanState("waiting_host", { candidates: list });
        return null;
    }
    if (cfg.lastHostInstanceId) {
        const remembered = list.filter(h => h.instanceId === cfg.lastHostInstanceId);
        if (remembered.length === 1)
            return remembered[0];
        if (remembered.length > 1) {
            setLanState("multiple_hosts", { candidates: list });
            return null;
        }
    }
    if (list.length === 1)
        return list[0];
    setLanState("multiple_hosts", { candidates: list });
    return null;
}
/** 分级健康检查：客户端据此区分「正在启动」「版本不兼容」「需要配对」等状态 */
function checkHealthDetailed(baseUrl, timeoutMs) {
    return new Promise(resolve => {
        if (!baseUrl)
            return resolve(null);
        try {
            const parsed = new URL(baseUrl.replace(/\/+$/, "") + "/api/health?protocolVersion=" + LAN_PROTOCOL_VERSION);
            const cli = parsed.protocol === "https:" ? https : http;
            const req = cli.get(parsed.href, { timeout: timeoutMs || 1400 }, res => {
                let raw = "";
                res.on("data", c => { raw += c; });
                res.on("end", () => {
                    if (res.statusCode !== 200)
                        return resolve(null);
                    try {
                        const j = JSON.parse(raw);
                        if (!j || j.tableId !== "emp")
                            return resolve(null);
                        resolve(j);
                    }
                    catch (e) {
                        resolve(null);
                    }
                });
            });
            req.on("error", () => resolve(null));
            req.on("timeout", () => { req.destroy(); resolve(null); });
        }
        catch (e) {
            resolve(null);
        }
    });
}
let mainWin = null;
let hostWin = null;
let serverDlg = null;
let tray = null;
let isQuitting = false;
let handlingAutoReinstall = false;
let builtinServerProc = null;
let builtinServerUrl = "";
let builtinServerStderr = "";
let builtinShareLan = false;
let currentMode = ""; // "builtin" | "shared"
let currentServerUrl = "";
let reconnectBusy = false;
let reconnectMisses = 0;
function loadConfig() {
    try {
        const d = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
        return Object.assign(emptyConfig(), d);
    }
    catch (e) {
        return emptyConfig();
    }
}
function emptyConfig() {
    return { serverUrl: "", language: "zh-CN", darkTitleBar: false, preferLocal: false,
        projectId: "", shareLan: false, role: "", setupCompleted: false,
        lastHostInstanceId: "", lockedInstanceId: "", pinnedHostUrl: "", dataDir: "" };
}
function saveConfig(cfg) {
    const prev = loadConfig();
    const nextLang = (cfg && cfg.language) ? cfg.language : prev.language;
    const nextDark = (cfg && typeof cfg.darkTitleBar === "boolean") ? cfg.darkTitleBar : prev.darkTitleBar;
    const nextPreferLocal = (cfg && typeof cfg.preferLocal === "boolean") ? cfg.preferLocal : prev.preferLocal;
    const nextShareLan = (cfg && typeof cfg.shareLan === "boolean") ? cfg.shareLan : prev.shareLan;
    const nextServerUrl = (cfg && Object.prototype.hasOwnProperty.call(cfg, "serverUrl"))
        ? String(cfg.serverUrl || "").trim().replace(/\/+$/, "")
        : String(prev.serverUrl || "").trim().replace(/\/+$/, "");
    const nextProjectId = (cfg && Object.prototype.hasOwnProperty.call(cfg, "projectId"))
        ? String(cfg.projectId || "").trim()
        : String(prev.projectId || "").trim();
    const next = emptyConfig();
    next.serverUrl = nextServerUrl;
    next.language = nextLang === "en" ? "en" : "zh-CN";
    next.darkTitleBar = !!nextDark;
    next.preferLocal = !!nextPreferLocal;
    next.projectId = nextProjectId;
    next.shareLan = !!nextShareLan;
    // 运行时自动层与管理员预置层：客户端缓存实例 ID / 稳定名称，绝不缓存裸 IP 作为唯一身份
    next.role = (cfg && cfg.role !== undefined) ? cfg.role : prev.role;
    next.setupCompleted = (cfg && typeof cfg.setupCompleted === "boolean") ? cfg.setupCompleted : prev.setupCompleted;
    next.lastHostInstanceId = (cfg && cfg.lastHostInstanceId !== undefined) ? String(cfg.lastHostInstanceId || "").trim() : prev.lastHostInstanceId;
    next.lockedInstanceId = (cfg && cfg.lockedInstanceId !== undefined) ? String(cfg.lockedInstanceId || "").trim() : prev.lockedInstanceId;
    next.pinnedHostUrl = (cfg && cfg.pinnedHostUrl !== undefined) ? String(cfg.pinnedHostUrl || "").trim().replace(/\/+$/, "") : prev.pinnedHostUrl;
    next.dataDir = (cfg && cfg.dataDir !== undefined) ? String(cfg.dataDir || "").trim() : prev.dataDir;
    fs.mkdirSync(path.dirname(CONFIG_PATH), { recursive: true });
    fs.writeFileSync(CONFIG_PATH, JSON.stringify(next, null, 2), "utf8");
}
function checkHealth(baseUrl, timeoutMs, expectedProjectId) {
    return new Promise(resolve => {
        if (!baseUrl)
            return resolve(false);
        try {
            const parsed = new URL(baseUrl.replace(/\/+$/, "") + "/api/health");
            const cli = parsed.protocol === "https:" ? https : http;
            const req = cli.get(parsed.href, { timeout: timeoutMs || 1400 }, res => {
                let raw = "";
                res.on("data", c => { raw += c; });
                res.on("end", () => {
                    if (res.statusCode !== 200)
                        return resolve(false);
                    try {
                        const j = JSON.parse(raw);
                        // 严格校验：端口 8080 上可能有别的软件返回 HTTP 200，绝不能误判为 EMP 服务端
                        // 若已记住项目编号，再核对是否同一套库，防止连到测试库或另一份副本
                        const ok = !!(j && j.ok === true && j.tableId === "emp" &&
                            (!expectedProjectId || !j.projectId || j.projectId === expectedProjectId));
                        resolve(ok);
                    }
                    catch (e) {
                        resolve(false);
                    }
                });
            });
            req.on("error", () => resolve(false));
            req.on("timeout", () => { req.destroy(); resolve(false); });
        }
        catch (e) {
            resolve(false);
        }
    });
}
function fetchProjectId(baseUrl) {
    return new Promise(resolve => {
        if (!baseUrl)
            return resolve("");
        try {
            const parsed = new URL(baseUrl.replace(/\/+$/, "") + "/api/health");
            const cli = parsed.protocol === "https:" ? https : http;
            const req = cli.get(parsed.href, { timeout: 1200 }, res => {
                let raw = "";
                res.on("data", c => { raw += c; });
                res.on("end", () => {
                    try {
                        resolve(String((JSON.parse(raw) || {}).projectId || ""));
                    }
                    catch (e) {
                        resolve("");
                    }
                });
            });
            req.on("error", () => resolve(""));
            req.on("timeout", () => { req.destroy(); resolve(""); });
        }
        catch (e) {
            resolve("");
        }
    });
}
function getBroadcastTargets() {
    const targets = new Set(["255.255.255.255"]);
    const nets = os.networkInterfaces();
    Object.keys(nets).forEach(name => {
        (nets[name] || []).forEach(n => {
            if (n.family !== "IPv4" || n.internal || !n.netmask)
                return;
            const ipParts = n.address.split(".").map(Number);
            const maskParts = n.netmask.split(".").map(Number);
            if (ipParts.length === 4 && maskParts.length === 4) {
                targets.add(ipParts.map((p, i) => (p | (~maskParts[i] & 255))).join("."));
            }
        });
    });
    return Array.from(targets);
}
function getLocalIpv4Prefixes() {
    const prefixes = new Set();
    const nets = os.networkInterfaces();
    Object.keys(nets).forEach(name => {
        (nets[name] || []).forEach(n => {
            if (n.family === "IPv4" && !n.internal) {
                const m = /^(\d+\.\d+\.\d+)\.\d+$/.exec(n.address);
                if (m)
                    prefixes.add(m[1] + ".");
            }
        });
    });
    return Array.from(prefixes);
}
async function scanSubnetForHost(portNum, timeoutMs) {
    const prefixes = getLocalIpv4Prefixes();
    const p = Number(portNum) || 8080;
    const perHost = Number(timeoutMs) || 240;
    if (await checkHealth("http://127.0.0.1:" + p, 350))
        return "http://127.0.0.1:" + p;
    for (const pref of prefixes) {
        let found = "";
        for (let start = 1; start <= 254 && !found; start += 64) {
            const end = Math.min(254, start + 63);
            const tasks = [];
            for (let i = start; i <= end; i++) {
                const u = "http://" + pref + i + ":" + p;
                tasks.push(checkHealth(u, perHost).then(ok => { if (ok && !found)
                    found = u; }));
            }
            await Promise.all(tasks);
        }
        if (found)
            return found;
    }
    return "";
}
async function probeHealthyUrls(urls, timeoutMs) {
    const list = Array.from(new Set(urls.filter(Boolean)));
    if (!list.length)
        return "";
    const results = await Promise.all(list.map(u => checkHealth(u, timeoutMs || 700).then(ok => (ok ? u : ""))));
    return results.find(Boolean) || "";
}
function discoverUdpHosts(timeoutMs) {
    const wait = Number(timeoutMs) || 1400;
    return new Promise(resolve => {
        const found = new Map();
        let done = false;
        let sock;
        const finish = () => {
            if (done)
                return;
            done = true;
            try {
                if (sock)
                    sock.close();
            }
            catch (e) { }
            resolve(Array.from(found.values()));
        };
        try {
            sock = dgram.createSocket("udp4");
            sock.on("error", () => { setLanState("local_discovery_disabled"); finish(); });
            sock.on("message", (msg, rinfo) => {
                try {
                    const d = JSON.parse(String(msg || ""));
                    if (!d || d.magic !== "EMP_HOST_V1")
                        return;
                    const port = Number(d.port) || 8080;
                    const ip = rinfo.address || (Array.isArray(d.ips) && d.ips[0]) || "";
                    if (!ip)
                        return;
                    const url = "http://" + ip + ":" + port;
                    if (!found.has(url)) {
                        found.set(url, {
                            url,
                            ip,
                            port,
                            projectId: String(d.projectId || ""),
                            hostname: d.hostname || ip,
                            version: d.version || "",
                            instanceId: String(d.instanceId || ""),
                            displayName: String(d.displayName || d.hostname || ip),
                            protocolVersion: Number(d.protocolVersion) || 0,
                            needsPairing: !!d.needsPairing,
                            capabilities: Array.isArray(d.capabilities) ? d.capabilities : [],
                            healthStage: d.healthStage || "ready"
                        });
                    }
                }
                catch (e) { }
            });
            sock.bind(0, () => {
                try {
                    sock.setBroadcast(true);
                    const buf = Buffer.from(DISCOVERY_MAGIC);
                    const targets = getBroadcastTargets();
                    const burst = () => targets.forEach(t => { try {
                        sock.send(buf, DISCOVERY_PORT, t);
                    }
                    catch (e) { } });
                    burst();
                    setTimeout(burst, 350);
                }
                catch (e) { }
            });
            setTimeout(finish, wait);
        }
        catch (e) {
            finish();
        }
    });
}
async function discoverServers(timeoutMs, allowSubnetScan) {
    const wait = Number(timeoutMs) || 1600;
    const found = new Map();
    // 1. 优先检查本机 localhost:8080（适配在共享主机或开发机本机直接打开客户端）
    if (await checkHealth("http://127.0.0.1:8080", 450)) {
        found.set("http://127.0.0.1:8080", {
            url: "http://127.0.0.1:8080",
            ip: "127.0.0.1",
            port: 8080,
            hostname: os.hostname() + "（本机服务）"
        });
    }
    // 2. UDP 41234 广播自动发现局域网服务端；IP 会变，优先验证稳定的主机名地址
    const udpHosts = await discoverUdpHosts(Math.max(600, wait - 200));
    const expectedProject = loadConfig().projectId || "";
    for (const h of udpHosts) {
        if (expectedProject && h.projectId && h.projectId !== expectedProject)
            continue;
        const names = [];
        if (h.hostname && h.hostname !== h.ip) {
            const raw = String(h.hostname).split(".")[0];
            if (raw) {
                names.push("http://" + raw + ":" + h.port);
                names.push("http://" + raw + ".local:" + h.port);
            }
            names.push("http://" + h.hostname + ":" + h.port);
        }
        names.push(h.url);
        const stableUrl = await probeHealthyUrls(names, 650);
        const chosen = stableUrl || h.url;
        if (!found.has(chosen)) {
            found.set(chosen, Object.assign({}, h, { url: chosen }));
        }
    }
    // 3. 路由器禁用 UDP 广播时的兜底：按本机网段扫描 8080（或已记忆地址的端口）
    if (found.size === 0 && allowSubnetScan !== false) {
        const saved = loadConfig().serverUrl;
        let savedPort = 8080;
        try {
            savedPort = Number(new URL(saved).port) || 8080;
        }
        catch (e) { }
        const fallback = await scanSubnetForHost(savedPort, 220);
        if (fallback) {
            found.set(fallback, { url: fallback, hostname: fallback, port: savedPort });
        }
    }
    return Array.from(found.values());
}
function updateTrayMenu() {
    if (!tray)
        return;
    if (HOST_SERVICE_MODE) {
        const url = currentServerUrl || builtinServerUrl || "";
        let autostart = false;
        try {
            autostart = electron_1.app.getLoginItemSettings().openAtLogin;
        }
        catch (e) { }
        tray.setToolTip("EMP 共享主机");
        tray.setContextMenu(electron_1.Menu.buildFromTemplate([
            { label: "共享主机运行中（无人值守）", enabled: false },
            { label: url ? ("服务地址：" + url) : "服务启动中", enabled: false },
            { type: "separator" },
            { label: "查看员工连接地址", click: () => createHostWindow() },
            {
                label: autostart ? "取消开机自启" : "设为开机自启",
                click: () => {
                    const next = !autostart;
                    try {
                        electron_1.app.setLoginItemSettings({ openAtLogin: next, args: ["--host-service", "--silent"] });
                    }
                    catch (e) { }
                    updateTrayMenu();
                }
            },
            { type: "separator" },
            {
                label: "退出共享主机模式并打开客户端",
                click: () => { isQuitting = true; electron_1.app.relaunch({ args: [] }); electron_1.app.quit(); }
            },
            { label: "退出共享主机服务", click: () => { isQuitting = true; electron_1.app.quit(); } }
        ]));
        return;
    }
    const cfg = loadConfig();
    const activeUrl = currentServerUrl || builtinServerUrl || cfg.serverUrl || "";
    const menu = electron_1.Menu.buildFromTemplate([
        { label: activeUrl ? ("已连接：" + activeUrl) : "EMP 客户端", enabled: false },
        { type: "separator" },
        {
            label: "显示主窗口",
            click: () => {
                if (!mainWin || mainWin.isDestroyed())
                    createMainWindow();
                else {
                    mainWin.show();
                    mainWin.focus();
                }
            }
        },
        { label: "切换服务端地址…", click: () => { saveConfig({ preferLocal: false }); openServerDialog(false); } },
        {
            label: "重新搜索共享主机",
            click: async () => {
                saveConfig({ preferLocal: false });
                await tryConnectSharedHost(true);
            }
        },
        {
            label: "使用本机内置服务",
            click: async () => {
                saveConfig({ preferLocal: true });
                await connectAndLoadWorkspace();
            }
        },
        {
            label: cfg.shareLan ? "当前允许局域网访问（点击改为仅本机）" : "当前仅本机访问（点击允许局域网）",
            click: async () => {
                const next = !loadConfig().shareLan;
                saveConfig({ shareLan: next, preferLocal: true });
                const url = await startBuiltinServer();
                currentServerUrl = url;
                loadWorkspaceUrl(url, "builtin");
                updateTrayMenu();
            }
        },
        {
            label: "让其他电脑连我（一键开启）",
            click: async () => {
                saveConfig({ preferLocal: true, shareLan: true });
                const url = await startBuiltinServer();
                currentServerUrl = url;
                loadWorkspaceUrl(url, "builtin");
                updateTrayMenu();
                const r = await fetchHostApi(url, "/api/host/local-bind", "POST", {});
                if (!r || !r.ok) {
                    electron_1.dialog.showMessageBoxSync({ type: "warning", title: "无法开启共享", message: String((r && r.error) || "请先注册老板管理员账号，再点此开启") });
                    return;
                }
                saveConfig({ preferLocal: true });
                const address = String(r.lanUrl || url);
                writeStartupLog("已一键开启本机共享，员工连接地址：" + address);
                const pick = electron_1.dialog.showMessageBoxSync({
                    type: "info",
                    buttons: ["复制员工连接地址", "知道了"],
                    defaultId: 0,
                    cancelId: 1,
                    title: "已开启，其他电脑可以连我了",
                    message: "员工安装同一个客户端后会自动搜到这台电脑，无需输入地址或配对码。",
                    detail: "如需手动填写，员工连接地址：" + address
                });
                if (pick === 0)
                    electron_1.clipboard.writeText(address);
            }
        },
        {
            label: "设为无人值守共享主机…",
            click: () => {
                const r = electron_1.dialog.showMessageBoxSync({
                    type: "info",
                    buttons: ["取消", "设为共享主机"],
                    defaultId: 1,
                    cancelId: 0,
                    title: "设为无人值守共享主机",
                    message: "把这台电脑设为专门给别人连的共享主机？",
                    detail: "切换后本机不再显示登录与业务界面，只显示员工连接地址和给老板的一次性加入码；适合无人操作的专用电脑、公司主机或云服务器。"
                });
                if (r === 1) {
                    isQuitting = true;
                    electron_1.app.relaunch({ args: ["--host-service"] });
                    electron_1.app.quit();
                }
            }
        },
        { type: "separator" },
        {
            label: "退出软件",
            click: () => {
                isQuitting = true;
                electron_1.app.quit();
            }
        }
    ]);
    tray.setContextMenu(menu);
}
function ensureTray() {
    if (tray) {
        updateTrayMenu();
        return;
    }
    try {
        const iconPath = APP_ICON_PATH;
        let img = electron_1.nativeImage.createFromPath(iconPath);
        if (!img.isEmpty())
            img = img.resize({ width: 18, height: 18 });
        tray = new electron_1.Tray(img);
        tray.setToolTip("EMP");
        tray.on("click", () => {
            if (HOST_SERVICE_MODE) {
                createHostWindow();
                return;
            }
            if (!mainWin || mainWin.isDestroyed())
                createMainWindow();
            else if (mainWin.isVisible())
                mainWin.focus();
            else {
                mainWin.show();
                mainWin.focus();
            }
        });
        updateTrayMenu();
    }
    catch (e) { }
}
function getBuiltinServerPath() {
    return electron_1.app.isPackaged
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
        path.join(home, "Desktop", "EMP"),
        path.join(home, "Downloads", "EMP"),
        path.join(home, "Documents", "EMP"),
        path.join(home, "Documents", "Antigravity", "EMP"),
        path.join(home, "EMP")
    ];
    if (process.platform === "win32") {
        candidateRoots.push("D:\\EMP", "C:\\EMP", "E:\\EMP");
    }
    if (!electron_1.app.isPackaged) {
        candidateRoots.unshift(path.resolve(__dirname, ".."));
    }
    // 常见同步盘根目录，便于旧版外部存储配置迁移
    const syncHint = /onedrive|dropbox|google\s*drive|icloud|nutstore|坚果云|百度网盘|baidunetdisk|aliyundrive|阿里云盘|wps|同步|syncthing|nextcloud/i;
    try {
        fs.readdirSync(home, { withFileTypes: true }).forEach(d => {
            if (d.isDirectory() && syncHint.test(d.name))
                candidateRoots.push(path.join(home, d.name));
        });
    }
    catch (e) { }
    if (process.platform === "darwin") {
        try {
            fs.readdirSync("/Volumes").forEach(n => candidateRoots.push(path.join("/Volumes", n)));
        }
        catch (e) { }
    }
    const seen = new Set();
    const dataDirs = [];
    const cfgFiles = [];
    for (const rootDir of candidateRoots) {
        const resolved = path.resolve(rootDir);
        if (seen.has(resolved))
            continue;
        seen.add(resolved);
        const dataPath = path.join(resolved, "data");
        if (fs.existsSync(dataPath))
            dataDirs.push(dataPath);
        const cfgPath = path.join(resolved, "storage-config.json");
        if (fs.existsSync(cfgPath))
            cfgFiles.push(cfgPath);
    }
    return { dataDirs, cfgFiles };
}
function findFreePort(preferredPort) {
    const tryListen = (p) => new Promise((resolve, reject) => {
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
    if (!builtinServerProc)
        return;
    const proc = builtinServerProc;
    builtinServerProc = null;
    builtinServerUrl = "";
    builtinShareLan = false;
    try {
        if (!proc.killed)
            proc.kill("SIGTERM");
    }
    catch (e) { }
}
/** 首次引导里管理员选填的公司订单前缀：内置服务端就绪后一次性写入（已初始化则忽略） */
async function applyOrderPrefixBootstrap(baseUrl) {
    const prefix = String(loadConfig().orderPrefix || "").trim();
    if (!prefix)
        return;
    try {
        await fetchHostApi(baseUrl, "/api/company/order-prefix/bootstrap", "POST", { prefix });
        writeStartupLog("公司订单前缀已初始化：" + prefix);
    }
    catch (e) {
        // 已初始化或管理员已修改前缀时不阻断启动，后续修改走管理员二次确认入口
    }
}
async function startBuiltinServer() {
    const wantShareLan = !!(HOST_SERVICE_MODE || loadConfig().shareLan);
    if (builtinServerProc && builtinServerUrl && builtinShareLan === wantShareLan && await checkHealth(builtinServerUrl, 800)) {
        return builtinServerUrl;
    }
    stopBuiltinServer();
    const serverPath = getBuiltinServerPath();
    if (!fs.existsSync(serverPath)) {
        writeStartupLog("内置服务端文件缺失：" + serverPath);
        throw new Error("内置服务端文件缺失：" + serverPath + "\n请重新安装最新版本 EMP。");
    }
    const port = await findFreePort(8080);
    const targetUrl = "http://127.0.0.1:" + port;
    builtinServerStderr = "";
    const legacy = findLegacyServerPaths();
    const env = Object.assign({}, process.env, {
        ELECTRON_RUN_AS_NODE: "1",
        PORT: String(port),
        HOST: wantShareLan ? "0.0.0.0" : "127.0.0.1",
        DISABLE_DISCOVERY: wantShareLan ? "0" : "1"
    });
    builtinShareLan = wantShareLan;
    if (legacy.dataDirs.length > 0 && !env.EMP_LEGACY_DATA_DIR) {
        env.EMP_LEGACY_DATA_DIR = legacy.dataDirs.join(path.delimiter);
    }
    if (legacy.cfgFiles.length > 0 && !env.EMP_LEGACY_STORAGE_CONFIG_FILE) {
        env.EMP_LEGACY_STORAGE_CONFIG_FILE = legacy.cfgFiles.join(path.delimiter);
    }
    // 引导页选择的数据目录必须生效；未选时由 server.js 自行按
    // DATA_DIR > USER_DATA_HOME/storage-config.json > USER_DATA_HOME 解析
    const cfgDataDir = String(loadConfig().dataDir || "").trim();
    if (cfgDataDir)
        env.DATA_DIR = cfgDataDir;
    else
        delete env.DATA_DIR;
    // 清除可能干扰内置 Node 运行时的外部环境变量（Windows 开发机常见 NODE_OPTIONS）
    delete env.NODE_OPTIONS;
    delete env.STORAGE_CONFIG_FILE;
    let exitedEarly = false;
    let exitCode = null;
    const proc = (0, child_process_1.spawn)(process.execPath, [serverPath], {
        env,
        cwd: path.dirname(serverPath),
        stdio: ["ignore", "pipe", "pipe"]
    });
    builtinServerProc = proc;
    const appendLog = (chunk) => {
        builtinServerStderr = (builtinServerStderr + String(chunk || "")).slice(-4000);
    };
    if (proc.stderr)
        proc.stderr.on("data", appendLog);
    if (proc.stdout)
        proc.stdout.on("data", appendLog);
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
            writeStartupLog("内置服务端异常退出 code=" + exitCode + " " + builtinServerStderr.trim());
            throw new Error("内置服务端进程异常退出（退出码 " + exitCode + "）：\n" + (builtinServerStderr.trim() || "无详细日志"));
        }
        if (await checkHealth(targetUrl, 450)) {
            builtinServerUrl = targetUrl;
            void applyOrderPrefixBootstrap(targetUrl);
            return targetUrl;
        }
        await new Promise(r => setTimeout(r, 200));
    }
    stopBuiltinServer();
    writeStartupLog("内置服务端启动超时 port=" + port + " " + builtinServerStderr.trim());
    throw new Error("内置服务端启动超时（端口 " + port + "）：\n" + (builtinServerStderr.trim() || "健康检查未通过"));
}
function fetchHostApi(baseUrl, apiPath, method, payload) {
    return new Promise(resolve => {
        let url;
        try {
            url = new URL(String(baseUrl || "").replace(/\/+$/, "") + apiPath);
        }
        catch (e) {
            return resolve(null);
        }
        if (url.protocol !== "http:" && url.protocol !== "https:")
            return resolve(null);
        const cli = url.protocol === "https:" ? https : http;
        const body = payload === undefined ? "" : JSON.stringify(payload);
        const opts = { method: method || "GET", timeout: 2000 };
        if (body) {
            opts.headers = { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) };
        }
        const req = cli.request(url, opts, res => {
            let raw = "";
            res.on("data", c => { raw += c; });
            res.on("end", () => {
                try {
                    resolve(JSON.parse(raw));
                }
                catch (e) {
                    resolve(null);
                }
            });
        });
        req.on("error", () => resolve(null));
        req.on("timeout", () => { req.destroy(); resolve(null); });
        if (body)
            req.write(body);
        req.end();
    });
}
function fetchTextUrl(baseUrl, apiPath, timeoutMs) {
    return new Promise(resolve => {
        let url;
        try {
            url = new URL(String(baseUrl || "").replace(/\/+$/, "") + apiPath);
        }
        catch (e) {
            return resolve("");
        }
        if (url.protocol !== "http:" && url.protocol !== "https:")
            return resolve("");
        const cli = url.protocol === "https:" ? https : http;
        const req = cli.get(url, { timeout: timeoutMs || 3000 }, res => {
            let raw = "";
            res.on("data", c => { raw += c; });
            res.on("end", () => resolve(res.statusCode === 200 ? raw : ""));
        });
        req.on("error", () => resolve(""));
        req.on("timeout", () => { req.destroy(); resolve(""); });
    });
}
async function startHostService() {
    let url = "";
    try {
        url = await startBuiltinServer();
    }
    catch (e) {
        electron_1.dialog.showErrorBox("EMP 共享主机启动失败", (e && typeof e === "object" && "message" in e) ? String(e.message) : String(e));
        electron_1.app.quit();
        return;
    }
    currentServerUrl = url;
    currentMode = "host";
    const info = await fetchHostApi(url, "/api/host/pair-code", "GET");
    writeStartupLog("共享主机模式运行中：" + url + " 数据目录：" + (info && info.dataDir ? info.dataDir : "默认") + " 状态：" + (info && info.paired ? "已配对" : "待配对"));
    if (info && !info.paired && info.code) {
        writeStartupLog("员工连接地址：" + (info.lanUrl || url) + " 一次性加入码：" + String(info.code).slice(0, 3) + " " + String(info.code).slice(3));
    }
    ensureTray();
    // 状态页不是登录页：无人值守模式也显示一次，避免 macOS 上只有托盘图标、用户找不到
    createHostWindow();
}
function createHostWindow() {
    if (hostWin && !hostWin.isDestroyed()) {
        hostWin.show();
        hostWin.focus();
        return;
    }
    hostWin = new electron_1.BrowserWindow({
        width: 480,
        height: 580,
        minWidth: 420,
        minHeight: 460,
        backgroundColor: "#FBF7F0",
        title: "EMP 共享主机",
        icon: APP_ICON_PATH,
        webPreferences: {
            preload: path.join(__dirname, "host-preload.js"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });
    hostWin.loadFile(path.join(__dirname, "host-service.html"));
    hostWin.on("closed", () => { hostWin = null; });
}
function loadWorkspaceUrl(target, mode, hash) {
    currentServerUrl = String(target || "").replace(/\/+$/, "");
    currentMode = mode || "";
    reconnectMisses = 0;
    updateTrayMenu();
    if (!currentServerUrl)
        return;
    checkHealthDetailed(currentServerUrl, 1200).then(h => {
        if (h && h.instanceId)
            saveConfig({ lastHostInstanceId: h.instanceId, projectId: h.projectId || "" });
    });
    if (!mainWin || mainWin.isDestroyed()) {
        createMainWindow(currentServerUrl, hash);
    }
    else {
        mainWin.loadURL(currentServerUrl + "/?app=desktop" + (hash ? "#" + hash : ""));
        if (!mainWin.isVisible())
            mainWin.show();
    }
    try {
        if (mainWin && !mainWin.isDestroyed() && mainWin.webContents) {
            mainWin.webContents.send("desktop:server-status", { mode: currentMode, url: currentServerUrl });
        }
    }
    catch (e) { }
}
async function tryConnectSharedHost(_forceDiscover, allowSubnetScan) {
    const url = await resolveSharedHost(allowSubnetScan);
    if (!url)
        return false;
    loadWorkspaceUrl(url, "shared");
    return true;
}
/** 已保存角色为纯客户端时的完整连接流程（基线 §6 客户端启动流程 1~6） */
async function resolveSharedHost(allowSubnetScan) {
    const cfg = loadConfig();
    const self = lanSelfCheck();
    if (self.code !== "NONE") {
        setLanState(self.state);
        return "";
    }
    setLanState("discovering");
    const accept = (url, h) => {
        // 身份是实例 ID，地址与端口只作「现查现用」，日常 IP/端口变化不触发首次引导
        saveConfig({ serverUrl: url, lastHostInstanceId: h.instanceId || "", projectId: h.projectId || cfg.projectId });
        setLanState("connected", { instanceId: h.instanceId, url });
        return url;
    };
    const classify = (h) => {
        if (!h) {
            setLanState("waiting_host");
            return "";
        }
        if (h.protocolVersion !== LAN_PROTOCOL_VERSION || h.healthStage === "protocol_incompatible") {
            setLanState("version_incompatible");
            return "";
        }
        if (h.healthStage === "db_migrating" || h.healthStage === "db_unavailable") {
            setLanState("host_starting");
            return "";
        }
        // 配对是可选增强（绑定管理员账号），绝不作为安装/连接的前置门槛；
        // 与移动端/鸿蒙端 classify 及 server.ts /api/health 的 ok 口径保持一致
        if (h.healthStage === "pairing_required" || h.needsPairing) {
            writeStartupLog("主机尚未绑定管理员账号，按可选增强处理，正常连接");
        }
        if (cfg.lockedInstanceId && h.instanceId !== cfg.lockedInstanceId) {
            setLanState("waiting_host");
            return "";
        }
        return "ok";
    };
    // 1. 管理员预置稳定地址（固定域名 / 企业组网），广播发现不是唯一连接方式
    if (cfg.pinnedHostUrl) {
        const h = await checkHealthDetailed(cfg.pinnedHostUrl, 1800);
        if (h && classify(h) === "ok")
            return accept(cfg.pinnedHostUrl, h);
        if (h)
            return "";
    }
    // 2. 上次成功的地址先复查，但身份仍以实例 ID 为准
    if (cfg.serverUrl && cfg.lastHostInstanceId) {
        const h = await checkHealthDetailed(cfg.serverUrl, 1200);
        if (h && h.instanceId === cfg.lastHostInstanceId && classify(h) === "ok")
            return accept(cfg.serverUrl, h);
    }
    // 3. 局域网发现：一个则健康检查，多个则候选列表或按锁定实例自动选择
    const found = await discoverServers(1600, allowSubnetScan);
    if (found.length > 0)
        setLanState("candidate_found", { candidates: found });
    const chosen = selectCandidate(found);
    if (!chosen) {
        if (lanState !== "multiple_hosts")
            setLanState(found.length ? "network_isolated" : "waiting_host", { candidates: found });
        return "";
    }
    const h = await checkHealthDetailed(chosen.url, 1800);
    if (classify(h) !== "ok")
        return "";
    return accept(chosen.url, h);
}
/** 按已保存的四种角色决定启动路径（基线 §3 角色矩阵） */
async function resolveTargetServer() {
    const cfg = loadConfig();
    if (cfg.role === "client")
        return await resolveSharedHost(true);
    // 本机模式 / 本机兼主机：一台电脑单包即用，手机/PDA 要访问时同时开启局域网主机能力
    if (cfg.role === "host_with_ui" && !cfg.shareLan)
        saveConfig({ shareLan: true });
    if (cfg.role === "local" || cfg.role === "host_with_ui" || cfg.role === "headless_host") {
        return await startBuiltinServer();
    }
    // 尚未完成首次引导：不自动变主机、不自动选主机，交由引导页决定
    return "";
}
async function connectAndLoadWorkspace() {
    let target = "";
    try {
        // 引导页只在首次安装 / 首次启动出现一次，后续按已保存角色直接运行
        if (!loadConfig().setupCompleted) {
            openServerDialog(false);
            return "";
        }
        target = await resolveTargetServer();
        writeStartupLog("启动成功：" + (target === builtinServerUrl ? "本机内置服务" : "共享主机") + " " + target);
    }
    catch (e) {
        const msg = (e && typeof e === "object" && "message" in e) ? String(e.message) : String(e);
        writeStartupLog("启动失败：" + msg + "\n诊断日志：" + STARTUP_LOG);
        electron_1.dialog.showErrorBox("EMP 启动失败", msg + "\n\n诊断日志：" + STARTUP_LOG);
        openServerDialog(true);
        return;
    }
    if (!target) {
        // 发现不到服务器不是报错退出，而是进入「等待服务器」并自动重试（基线 §2.10 / §6）
        if (lanState !== "multiple_hosts" && lanState !== "version_incompatible")
            setLanState("waiting_host");
        openServerDialog(false);
        return "";
    }
    loadWorkspaceUrl(target, target === builtinServerUrl ? "builtin" : "shared");
}
// 心跳与自动重试：主机下线 / IP 变化时回到等待状态，绝不自动变成本地主（禁止事项）
function startAutoReconnect() {
    setInterval(async () => {
        if (isQuitting || reconnectBusy || HOST_SERVICE_MODE)
            return;
        const cfg = loadConfig();
        if (!cfg.setupCompleted || cfg.role !== "client")
            return;
        reconnectBusy = true;
        try {
            // 建立连接后保持心跳；主机正在启动数据库 / 版本不兼容分别给出分级状态
            if (lanState === "connected" && currentServerUrl) {
                const h = await checkHealthDetailed(currentServerUrl, 900);
                if (h && h.healthStage === "ready" && h.protocolVersion === LAN_PROTOCOL_VERSION) {
                    reconnectMisses = 0;
                    return;
                }
                if (h && (h.healthStage === "db_migrating" || h.healthStage === "db_unavailable")) {
                    setLanState("host_starting");
                    return;
                }
                if (h && (h.protocolVersion !== LAN_PROTOCOL_VERSION || h.healthStage === "protocol_incompatible")) {
                    setLanState("version_incompatible");
                    return;
                }
            }
            // 主机晚开机 / 每天断电 / IP 每天变化：自动重发现并恢复
            const url = await resolveSharedHost(false);
            if (url)
                loadWorkspaceUrl(url, "shared");
        }
        catch (e) { }
        finally {
            reconnectBusy = false;
        }
    }, 15000).unref();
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
    return electron_1.Menu.buildFromTemplate([
        {
            label: electron_1.app.getName(),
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
        { label: t.file, submenu: [{ label: t.close, role: "close" }] },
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
                    label: t.substitutions,
                    submenu: [
                        { label: t.showSubstitutions, role: "showSubstitutions" },
                        { type: "separator" },
                        { label: t.smartQuotes, role: "toggleSmartQuotes" },
                        { label: t.smartDashes, role: "toggleSmartDashes" },
                        { label: t.textReplacement, role: "toggleTextReplacement" }
                    ]
                },
                {
                    label: t.speech,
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
                { label: t.devtools, role: "toggleDevTools" },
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
        { label: t.help, submenu: [{ label: t.about, role: "about" }] }
    ]);
}
function sendWinState(win) {
    try {
        if (win && !win.isDestroyed() && win.webContents) {
            win.webContents.send("desktop:win-state", { maximized: win.isMaximized() });
        }
    }
    catch (e) { }
}
function createMainWindow(initialUrl, initialHash) {
    const isMac = process.platform === "darwin";
    const isWin = process.platform === "win32";
    mainWin = new electron_1.BrowserWindow({
        width: 1320,
        height: 860,
        minWidth: 1024,
        minHeight: 680,
        backgroundColor: "#F5F5F7",
        title: "EMP",
        icon: APP_ICON_PATH,
        // Windows 不再用原生 titleBarOverlay（它会把右上角画成一整块纯色，跟页面背景对不上），
        // 改为隐藏原生标题栏，由页面自绘透明的最小化/最大化/关闭按钮（悬停才显底色）。
        titleBarStyle: isMac ? "hiddenInset" : (isWin ? "hidden" : "default"),
        trafficLightPosition: isMac ? { x: 14, y: 14 } : undefined,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false
        }
    });
    mainWin.webContents.setWindowOpenHandler(({ url }) => {
        electron_1.shell.openExternal(url);
        return { action: "deny" };
    });
    mainWin.on("closed", () => { mainWin = null; });
    const syncWinState = () => { if (mainWin && !mainWin.isDestroyed())
        sendWinState(mainWin); };
    mainWin.on("maximize", syncWinState);
    mainWin.on("unmaximize", syncWinState);
    mainWin.on("enter-full-screen", syncWinState);
    mainWin.on("leave-full-screen", syncWinState);
    if (initialUrl) {
        mainWin.loadURL(initialUrl.replace(/\/+$/, "") + "/?app=desktop" + (initialHash ? "#" + initialHash : ""));
    }
}
function openServerDialog(exitIfEmpty) {
    if (serverDlg && !serverDlg.isDestroyed()) {
        serverDlg.focus();
        return;
    }
    const isMac = process.platform === "darwin";
    serverDlg = new electron_1.BrowserWindow({
        parent: (mainWin && mainWin.isVisible()) ? mainWin : undefined,
        modal: !!(mainWin && mainWin.isVisible()),
        width: 560,
        height: isMac ? 660 : 640,
        minWidth: 520,
        minHeight: 560,
        resizable: true,
        minimizable: false,
        maximizable: false,
        backgroundColor: "#FFFFFF",
        titleBarStyle: isMac ? "hiddenInset" : "default",
        trafficLightPosition: isMac ? { x: 14, y: 14 } : undefined,
        title: "EMP · 首次设置 / 更改本机角色",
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
            electron_1.app.quit();
        }
    });
}
function shEsc(s) {
    return "'" + String(s || "").replace(/'/g, "'\\''") + "'";
}
function triggerMacAutoReinstall(mountPoint, mountedAppPath) {
    if (handlingAutoReinstall || !electron_1.app.isPackaged || process.platform !== "darwin")
        return;
    if (process.execPath.startsWith("/Volumes/"))
        return;
    const currentAppBundle = path.resolve(process.execPath, "..", "..", "..");
    if (!currentAppBundle.endsWith(".app") || !fs.existsSync(mountedAppPath))
        return;
    handlingAutoReinstall = true;
    const scriptPath = path.join(os.tmpdir(), "emp-reinstall-" + Date.now() + ".sh");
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
        const child = (0, child_process_1.spawn)("/bin/sh", [scriptPath], { detached: true, stdio: "ignore" });
        child.unref();
        isQuitting = true;
        electron_1.app.quit();
    }
    catch (e) {
        handlingAutoReinstall = false;
    }
}
function startMacDmgWatcher() {
    if (!electron_1.app.isPackaged || process.platform !== "darwin" || process.execPath.startsWith("/Volumes/"))
        return;
    const listMountedDmgDirs = () => {
        try {
            return fs.readdirSync("/Volumes")
                .filter(n => n.startsWith("EMP"))
                .map(n => path.join("/Volumes", n));
        }
        catch (e) {
            return [];
        }
    };
    const knownAtStart = new Set(listMountedDmgDirs());
    const checkNewDmg = () => {
        if (handlingAutoReinstall)
            return;
        for (const mp of listMountedDmgDirs()) {
            if (knownAtStart.has(mp))
                continue;
            const appInVol = path.join(mp, "EMP.app");
            if (fs.existsSync(appInVol)) {
                triggerMacAutoReinstall(mp, appInVol);
                return;
            }
        }
    };
    try {
        const watcher = fs.watch("/Volumes", () => setTimeout(checkNewDmg, 450));
        if (watcher.unref)
            watcher.unref();
    }
    catch (e) { }
    setInterval(checkNewDmg, 2500).unref();
}
electron_1.ipcMain.handle("desktop:get-update-config", () => GITHUB_UPDATE_CONFIG);
electron_1.ipcMain.handle("desktop:get-config", () => loadConfig());
electron_1.ipcMain.handle("desktop:set-language", (_ev, lang) => {
    const normalized = lang === "en" ? "en" : "zh-CN";
    saveConfig({ language: normalized });
    if (process.platform === "darwin")
        electron_1.Menu.setApplicationMenu(buildAppMenu(normalized));
    return normalized;
});
electron_1.ipcMain.handle("desktop:set-titlebar-theme", (_ev, opts) => {
    // Windows 改为页面自绘标题栏按钮，原生 overlay 不再使用；这里只记住偏好，避免老前端调用报错
    const dark = !!(opts && opts.dark);
    saveConfig({ darkTitleBar: dark });
    return true;
});
// 自绘窗口按钮（Windows）：最小化 / 最大化-还原 / 关闭，并回报最大化状态
electron_1.ipcMain.handle("desktop:win-control", (ev, action) => {
    const win = electron_1.BrowserWindow.fromWebContents(ev.sender);
    if (!win || win.isDestroyed())
        return { ok: false, maximized: false };
    if (action === "minimize")
        win.minimize();
    else if (action === "maximize") {
        if (win.isMaximized())
            win.unmaximize();
        else
            win.maximize();
    }
    else if (action === "close")
        win.close();
    return { ok: true, maximized: win.isMaximized() };
});
electron_1.ipcMain.handle("desktop:win-state", ev => {
    const win = electron_1.BrowserWindow.fromWebContents(ev.sender);
    return { maximized: !!(win && !win.isDestroyed() && win.isMaximized()) };
});
electron_1.ipcMain.handle("desktop:host-status", async () => {
    const url = currentServerUrl || builtinServerUrl || "";
    const info = await fetchHostApi(url, "/api/host/pair-code", "GET");
    let autostart = false;
    try {
        autostart = electron_1.app.getLoginItemSettings().openAtLogin;
    }
    catch (e) { }
    return Object.assign({ url, autostart }, info || {});
});
electron_1.ipcMain.handle("desktop:set-share-lan", async (_ev, enabled) => {
    const on = !!enabled;
    saveConfig({ shareLan: on, preferLocal: true });
    const url = await startBuiltinServer();
    currentServerUrl = url;
    loadWorkspaceUrl(url, "builtin");
    updateTrayMenu();
    return { ok: true, shareLan: on, url };
});
electron_1.ipcMain.handle("desktop:host-local-bind", async () => {
    if (!loadConfig().shareLan && currentMode !== "host") {
        saveConfig({ shareLan: true, preferLocal: true });
        const url = await startBuiltinServer();
        currentServerUrl = url;
        loadWorkspaceUrl(url, "builtin");
        updateTrayMenu();
    }
    const url = builtinServerUrl || currentServerUrl || "";
    let host = "";
    try {
        host = new URL(url).hostname;
    }
    catch (e) { }
    if (!["127.0.0.1", "::1", "[::1]", "localhost"].includes(host)) {
        return { error: "仅允许在本机一键开启共享" };
    }
    const r = await fetchHostApi(url, "/api/host/local-bind", "POST", {});
    if (r && r.ok) {
        saveConfig({ preferLocal: true });
        writeStartupLog("已一键开启本机共享，员工连接地址：" + (r.lanUrl || url));
    }
    return r || { error: "连接本机服务失败，请确认客户端已启动" };
});
electron_1.ipcMain.handle("desktop:host-copy-text", async (_ev, text) => {
    try {
        electron_1.clipboard.writeText(String(text || ""));
        return true;
    }
    catch (e) {
        return false;
    }
});
electron_1.ipcMain.handle("desktop:host-refresh-code", async () => {
    const url = currentServerUrl || builtinServerUrl || "";
    const r = await fetchHostApi(url, "/api/host/pair-code/refresh", "POST");
    if (r && r.code)
        writeStartupLog("已刷新一次性配对码：" + String(r.code).slice(0, 3) + " " + String(r.code).slice(3));
    return r;
});
electron_1.ipcMain.handle("desktop:host-reset-admin-password", async (_ev, password) => {
    const url = currentServerUrl || builtinServerUrl || "";
    let host = "";
    try {
        host = new URL(url).hostname;
    }
    catch (e) { }
    if (!["127.0.0.1", "::1", "[::1]", "localhost"].includes(host)) {
        return { error: "重置老板密码仅允许在共享主机本机操作" };
    }
    const r = await fetchHostApi(url, "/api/host/reset-admin-password", "POST", { password: String(password || "").trim() });
    if (r && r.ok)
        writeStartupLog("已在共享主机本机重置老板管理员密码：" + (r.account || ""));
    return r || { error: "连接共享主机失败，请确认服务正在运行" };
});
electron_1.ipcMain.handle("desktop:host-toggle-autostart", async (_ev, enabled) => {
    try {
        electron_1.app.setLoginItemSettings({ openAtLogin: !!enabled, args: ["--host-service", "--silent"] });
    }
    catch (e) { }
    let autostart = false;
    try {
        autostart = electron_1.app.getLoginItemSettings().openAtLogin;
    }
    catch (e) { }
    updateTrayMenu();
    return autostart;
});
electron_1.ipcMain.handle("desktop:host-open-data", async () => {
    const url = currentServerUrl || builtinServerUrl || "";
    const info = await fetchHostApi(url, "/api/host/pair-code", "GET");
    if (info && typeof info.dataDir === "string" && fs.existsSync(info.dataDir)) {
        await electron_1.shell.openPath(info.dataDir);
        return true;
    }
    return false;
});
electron_1.ipcMain.handle("desktop:open-mode-dialog", () => { openServerDialog(false); return true; });
/** 管理员预置 / 安装参数 / 组策略：无图形环境不依赖引导页完成等效设置 */
function applyInstallPolicy() {
    const argv = process.argv.slice(1).join(" ");
    const m = /--role=(local|host_with_ui|headless_host|client)/.exec(argv);
    const envRole = String(process.env.EMP_ROLE || "").trim();
    const role = m ? m[1] : (LAN_PROTO.roles.indexOf(envRole) >= 0 ? envRole : "");
    const pinned = String(process.env.EMP_PINNED_HOST_URL || "").trim().replace(/\/+$/, "");
    const locked = String(process.env.EMP_LOCKED_INSTANCE_ID || "").trim();
    const dataDir = String(process.env.EMP_DATA_DIR || "").trim();
    if (!role && !pinned && !locked && !dataDir)
        return;
    const next = {};
    if (role) {
        next.role = role;
        next.setupCompleted = true;
    }
    if (pinned)
        next.pinnedHostUrl = pinned;
    if (locked)
        next.lockedInstanceId = locked;
    if (dataDir)
        next.dataDir = dataDir;
    saveConfig(next);
    writeStartupLog("已应用安装参数/管理员预置：role=" + (role || "-") + " pinned=" + (pinned ? "yes" : "no") + " locked=" + (locked ? "yes" : "no"));
}
/** 引导完成落点（基线 §4 表格）：保存角色后不再反复询问 */
async function finishSetup(opts) {
    const role = String(opts.role || "");
    if (LAN_PROTO.roles.indexOf(role) < 0)
        return { ok: false, role: "", message: "请选择本机角色" };
    const next = { role, setupCompleted: true };
    if (opts.dataDir !== undefined)
        next.dataDir = String(opts.dataDir || "").trim();
    if (opts.orderPrefix !== undefined)
        next.orderPrefix = String(opts.orderPrefix || "").trim();
    if (opts.pinnedHostUrl !== undefined)
        next.pinnedHostUrl = String(opts.pinnedHostUrl || "").trim().replace(/\/+$/, "");
    if (opts.lockedInstanceId !== undefined)
        next.lockedInstanceId = String(opts.lockedInstanceId || "").trim();
    if (opts.serverUrl !== undefined)
        next.serverUrl = String(opts.serverUrl || "").trim().replace(/\/+$/, "");
    if (opts.lastHostInstanceId !== undefined)
        next.lastHostInstanceId = String(opts.lastHostInstanceId || "").trim();
    if (role === "host_with_ui" || role === "headless_host")
        next.shareLan = true;
    if (role === "client")
        next.preferLocal = false;
    if (role === "local")
        next.preferLocal = true;
    saveConfig(next);
    if (serverDlg && !serverDlg.isDestroyed())
        serverDlg.close();
    if (role === "headless_host") {
        // 仅后台服务器：不进入登录页，直接后台常驻并注册等效自启
        try {
            electron_1.app.setLoginItemSettings({ openAtLogin: true, args: ["--host-service", "--silent"] });
        }
        catch (e) { }
        isQuitting = true;
        electron_1.app.relaunch({ args: ["--host-service", "--silent"] });
        electron_1.app.quit();
        return { ok: true, role };
    }
    if (role === "client" && opts.serverUrl) {
        const url = String(opts.serverUrl || "").trim().replace(/\/+$/, "");
        const h = await checkHealthDetailed(url, 2500);
        if (!h) {
            setLanState("waiting_host");
            openServerDialog(false);
            return { ok: true, role, message: "共享服务器暂未响应，已进入等待状态" };
        }
        saveConfig({ serverUrl: url, lastHostInstanceId: h.instanceId || "" });
        setLanState("connected", { instanceId: h.instanceId, url });
        loadWorkspaceUrl(url, "shared");
        return { ok: true, role };
    }
    // 引导落点：启动失败必须回传可理解的错误，不能让引导页卡在「正在保存设置并启动…」
    try {
        const target = await resolveTargetServer();
        if (!target) {
            openServerDialog(false);
            return { ok: true, role };
        }
        if (role === "host_with_ui") {
            // 创建数据目录后立即自动对外共享：绑定本机已注册的管理员账号（可选增强，失败不阻断共享）
            try {
                await fetchHostApi(target, "/api/host/local-bind", "POST", {});
            }
            catch (e) { }
            writeStartupLog("已自动开启共享：" + target + " 数据目录：" + (loadConfig().dataDir || "默认"));
        }
        loadWorkspaceUrl(target, target === builtinServerUrl ? "builtin" : "shared");
        return { ok: true, role };
    }
    catch (e) {
        const msg = (e && typeof e === "object" && "message" in e) ? String(e.message) : String(e);
        writeStartupLog("首次设置后启动失败：" + msg);
        openServerDialog(false);
        return { ok: false, role, message: msg };
    }
}
electron_1.ipcMain.handle("desktop:get-lan-state", () => {
    const msg = lanMessage(lanState);
    return { state: lanState, code: msg.code, category: msg.category, title: msg.title, detail: msg.detail };
});
electron_1.ipcMain.handle("desktop:lan-self-check", () => lanSelfCheck());
electron_1.ipcMain.handle("desktop:lan-discover", () => discoverServers(1800));
electron_1.ipcMain.handle("desktop:finish-setup", (_ev, opts) => finishSetup(opts || {}));
electron_1.ipcMain.handle("desktop:lan-pick-host", async (_ev, rawUrl) => {
    const url = String(rawUrl || "").trim().replace(/\/+$/, "");
    if (!/^https?:\/\//i.test(url))
        return { ok: false, message: "地址格式不正确" };
    const h = await checkHealthDetailed(url, 2500);
    if (!h)
        return { ok: false, message: "共享服务器未响应" };
    if (h.protocolVersion !== LAN_PROTOCOL_VERSION)
        return { ok: false, message: "共享服务器版本与客户端不兼容，请升级" };
    if (h.healthStage === "db_migrating" || h.healthStage === "db_unavailable")
        return { ok: false, message: "共享服务器正在启动数据库" };
    const cfg = loadConfig();
    if (cfg.lockedInstanceId && h.instanceId !== cfg.lockedInstanceId)
        return { ok: false, message: "该主机不是管理员锁定的共享服务器" };
    saveConfig({ serverUrl: url, lastHostInstanceId: h.instanceId || "", pinnedHostUrl: cfg.pinnedHostUrl });
    setLanState("connected", { instanceId: h.instanceId, url });
    loadWorkspaceUrl(url, "shared");
    return { ok: true, instanceId: h.instanceId };
});
electron_1.ipcMain.handle("desktop:lan-validate-data-dir", async (_ev, rawDir) => {
    const dir = String(rawDir || "").trim();
    if (!dir)
        return { ok: true, recommended: true, message: "使用推荐默认路径（本机用户数据目录）" };
    // 共享文件夹 / 网络盘禁止作为主数据库目录（禁止把数据库放在共享文件夹里多机读写）
    if (/^\\\\|^\/Volumes\/|^\/mnt\/|^\/media\//i.test(dir)) {
        return { ok: false, message: "请不要选择共享文件夹或网络盘，主数据只保存在唯一共享服务器上" };
    }
    try {
        fs.mkdirSync(dir, { recursive: true });
        fs.accessSync(dir, fs.constants.W_OK | fs.constants.R_OK);
        let freeMB = 0;
        try {
            const st = fs.statfsSync;
            if (st) {
                const v = st.call(fs, dir);
                freeMB = Math.round(v.bavail * v.bsize / 1048576);
            }
        }
        catch (e) { }
        if (freeMB > 0 && freeMB < 512)
            return { ok: false, message: "磁盘可用空间不足（" + freeMB + " MB），请至少保留 512 MB" };
        return { ok: true, freeMB, message: "目录可写，可用空间 " + (freeMB || "未知") + " MB" };
    }
    catch (e) {
        return { ok: false, message: "该目录不可写或没有权限，请更换数据存储路径" };
    }
});
electron_1.ipcMain.handle("desktop:lan-diagnostics", () => {
    const cfg = loadConfig();
    const report = {
        role: cfg.role || "client", state: lanState, code: lanMessage(lanState).code,
        protocolVersion: LAN_PROTOCOL_VERSION, instanceId: "", lastHostInstanceId: cfg.lastHostInstanceId,
        pinnedHostUrl: cfg.pinnedHostUrl, version: electron_1.app.getVersion(), platform: process.platform,
        time: new Date().toISOString(),
        notes: ["复制诊断信息给管理员", "启动日志：" + STARTUP_LOG]
    };
    return report;
});
electron_1.ipcMain.handle("desktop:discover-hosts", () => discoverServers(1800));
// 一键接入 AI Agent：客户端代劳写桥接文件与官方 MCP 配置，员工不用碰隐藏目录与 JSON
const AI_KEY_FILE = path.join(electron_1.app.getPath("userData"), "emp-ai-key.json");
electron_1.ipcMain.handle("desktop:get-ai-key", () => {
    try {
        return String(JSON.parse(fs.readFileSync(AI_KEY_FILE, "utf8")).apiKey || "");
    }
    catch (e) {
        return "";
    }
});
electron_1.ipcMain.handle("desktop:save-ai-key", (_ev, key) => {
    try {
        const clean = String(key || "").trim();
        if (clean)
            fs.writeFileSync(AI_KEY_FILE, JSON.stringify({ apiKey: clean }, null, 2), { mode: 0o600 });
        else {
            try {
                fs.unlinkSync(AI_KEY_FILE);
            }
            catch (e) { }
        }
        return true;
    }
    catch (e) {
        return false;
    }
});
electron_1.ipcMain.handle("desktop:ai-quick-tools", () => {
    const tools = Object.keys(AI_QUICK.AI_QUICK_TOOLS).map(id => ({ id, name: AI_QUICK.AI_QUICK_TOOLS[id].name, installed: AI_QUICK.aiToolInstalled(id), configPath: AI_QUICK.aiToolConfigPath(id) }));
    return { tools, installed: tools.filter(t => t.installed).map(t => t.id) };
});
electron_1.ipcMain.handle("desktop:ai-quick-setup", async (_ev, opts) => {
    const tool = String((opts && opts.tool) || "").trim();
    const apiKey = String((opts && opts.apiKey) || "").trim();
    const meta = AI_QUICK.AI_QUICK_TOOLS[tool];
    if (!meta)
        return { error: "暂不支持该工具一键接入，请使用下方手动配置" };
    if (!/^sk_emp_[A-Za-z0-9]{20,}$/.test(apiKey))
        return { error: "请先粘贴正确的 sk_emp_... 接入密钥" };
    const configFile = AI_QUICK.aiToolConfigPath(tool);
    const url = currentServerUrl || builtinServerUrl || "";
    if (!url)
        return { error: "客户端尚未连接服务端，请稍后再试" };
    try {
        const hostScript = await fetchTextUrl(url, "/api/ai/bridge.js?key=" + encodeURIComponent(apiKey), 4000);
        if (!hostScript || hostScript.indexOf("EMP_DISCOVER_V1") < 0) {
            return { error: "获取桥接文件失败，请确认与服务端连接正常" };
        }
        const bridgePath = path.join(os.homedir(), "emp-mcp-bridge.js");
        const tmpBridge = bridgePath + ".tmp-" + Date.now();
        fs.writeFileSync(tmpBridge, hostScript, "utf8");
        fs.renameSync(tmpBridge, bridgePath);
        const cmd = process.execPath;
        const envObj = { ELECTRON_RUN_AS_NODE: "1", EMP_API_KEY: apiKey };
        if (tool === "codex") {
            const entry = AI_QUICK.buildCodexEntry(cmd, bridgePath, apiKey);
            const raw = fs.existsSync(configFile) ? fs.readFileSync(configFile, "utf8") : "";
            AI_QUICK.writeConfigAtomic(configFile, AI_QUICK.mergeCodexToml(raw, entry));
        }
        else if (tool === "acciowork") {
            const entry = AI_QUICK.buildAccioEntry(cmd, bridgePath, apiKey);
            const raw = fs.existsSync(configFile) ? fs.readFileSync(configFile, "utf8") : "";
            AI_QUICK.writeConfigAtomic(configFile, AI_QUICK.mergeAccioJson(raw, entry));
        }
        else {
            const entry = { command: cmd, args: [bridgePath], env: envObj };
            const raw = fs.existsSync(configFile) ? fs.readFileSync(configFile, "utf8") : "";
            AI_QUICK.writeConfigAtomic(configFile, AI_QUICK.mergeMcpJson(raw, entry));
        }
        writeStartupLog("已一键接入 AI Agent：" + meta.name + " 配置文件：" + configFile + " 桥接器：" + bridgePath);
        return { ok: true, tool, name: meta.name, configPath: configFile, bridgePath, restart: meta.restart };
    }
    catch (e) {
        return { error: "写入配置失败：" + (e && typeof e === "object" && "message" in e ? String(e.message) : String(e)) };
    }
});
electron_1.ipcMain.handle("desktop:pick-data-dir", async (_ev, currentPath) => {
    const pick = await electron_1.dialog.showOpenDialog(mainWin || undefined, {
        title: "选择服务端数据存储目录（支持本机磁盘、移动硬盘或 NAS 映射目录）",
        defaultPath: currentPath || os.homedir(),
        properties: ["openDirectory", "createDirectory"]
    });
    if (pick.canceled || !pick.filePaths || !pick.filePaths[0])
        return { canceled: true };
    return { canceled: false, path: path.resolve(pick.filePaths[0]) };
});
electron_1.ipcMain.handle("desktop:open-local-path", async (_ev, dirPath) => {
    if (!dirPath || !fs.existsSync(dirPath))
        return false;
    await electron_1.shell.openPath(dirPath);
    return true;
});
electron_1.ipcMain.handle("desktop:save-config", async (_ev, next) => {
    let url = String((next && (next.serverUrl || next.hostUrl)) || "").trim().replace(/\/+$/, "");
    if (!url)
        throw new Error("请输入或搜索服务端地址，例如 http://192.168.1.100:8080");
    if (!/^https?:\/\//i.test(url))
        url = "http://" + url;
    const ok = await checkHealth(url, 3000);
    if (!ok) {
        throw new Error("无法连接到该服务端地址，请确认公司服务端已启动且在同一局域网内");
    }
    const merged = { serverUrl: url, preferLocal: false };
    saveConfig(merged);
    if (serverDlg && !serverDlg.isDestroyed())
        serverDlg.close();
    // 登录页「连接公司共享主机」：可携带一次性登录凭证 / 已加入标记，让新页面直接接管登录态
    let handoffHash = "";
    const handoff = next && next.handoff;
    if (handoff && typeof handoff === "object" && handoff.token) {
        const h = { token: String(handoff.token) };
        if (handoff.rememberToken)
            h.rememberToken = String(handoff.rememberToken);
        if (handoff.account)
            h.account = String(handoff.account);
        handoffHash = "emp_pair=" + encodeURIComponent(JSON.stringify(h));
    }
    else if (handoff && typeof handoff === "object" && handoff.joined) {
        handoffHash = "emp_joined=1";
    }
    loadWorkspaceUrl(url, "shared", handoffHash);
    return merged;
});
const gotSingleLock = electron_1.app.requestSingleInstanceLock();
if (!gotSingleLock) {
    electron_1.app.quit();
}
else {
    electron_1.app.on("second-instance", () => {
        if (HOST_SERVICE_MODE) {
            createHostWindow();
            return;
        }
        if (!mainWin || mainWin.isDestroyed())
            connectAndLoadWorkspace();
        else {
            if (mainWin.isMinimized())
                mainWin.restore();
            mainWin.show();
            mainWin.focus();
        }
    });
}
electron_1.app.whenReady().then(() => {
    if (!gotSingleLock)
        return;
    applyInstallPolicy();
    if (HOST_SERVICE_MODE) {
        if (process.platform === "darwin")
            electron_1.Menu.setApplicationMenu(null);
        startHostService();
        return;
    }
    if (process.platform === "darwin")
        electron_1.Menu.setApplicationMenu(buildAppMenu(loadConfig().language));
    startMacDmgWatcher();
    ensureTray();
    startAutoReconnect();
    connectAndLoadWorkspace();
    electron_1.app.on("activate", () => {
        if (!mainWin || mainWin.isDestroyed())
            connectAndLoadWorkspace();
        else {
            mainWin.show();
            mainWin.focus();
        }
    });
});
electron_1.app.on("window-all-closed", () => {
    if (process.platform !== "darwin")
        electron_1.app.quit();
});
electron_1.app.on("before-quit", () => {
    isQuitting = true;
    stopBuiltinServer();
});
electron_1.app.on("will-quit", () => {
    stopBuiltinServer();
});
