#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function asRecord(v) {
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
}
function errMsg(e) {
    return e instanceof Error ? e.message : String(e);
}
/**
 * EMP · Enterprise Product Manager 企业产品管理系统 —— 局域网共享服务器
 * 零外部依赖：仅使用 Node.js 内置模块 + 本地 JSON 持久化存储
 *
 * 启动：node server.js            （默认端口 8080，监听 0.0.0.0 供局域网访问）
 *       PORT=9000 node server.js  （自定义端口）
 */
const http = require("http");
const https = require("https");
const dgram = require("dgram");
const fs = require("fs");
const os = require("os");
const path = require("path");
const crypto = require("crypto");
const ROOT = __dirname;
// HTTP 端口不写死：PORT=0 或端口被占用时由系统分配空闲端口，listen 回调回填实际端口
let PORT = Number(process.env.PORT === undefined ? 8080 : process.env.PORT);
const HOST = process.env.HOST || "127.0.0.1";
const DISCOVERY_PORT = Number(process.env.DISCOVERY_PORT || 41234);
const DISCOVERY_MAGIC = "EMP_DISCOVER_V1";
const LAN_PROTOCOL_VERSION = 1;
const LAN_CAPABILITIES = ["pim", "wms", "purchase_order", "ai_agent", "barcode_label", "pda", "backup_restore", "diagnostics"];
const TABLE_ID = "emp";
const APP_VERSION = (() => {
    try {
        return fs.readFileSync(path.join(ROOT, "VERSION"), "utf8").trim() || "0.0.1";
    }
    catch (e) {
        return "0.0.1";
    }
})();
const APP_BUILD = "2026.12.26";
const USER_DATA_HOME = process.platform === "linux"
    ? path.join(os.homedir(), "EMP Data")
    : path.join(os.homedir(), "Documents", "EMP Data");
const LEGACY_DATA_CANDIDATES = (() => {
    const list = [];
    if (process.env.EMP_LEGACY_DATA_DIR) {
        String(process.env.EMP_LEGACY_DATA_DIR).split(path.delimiter).forEach(p => {
            const s = String(p || "").trim();
            if (s)
                list.push(path.resolve(s));
        });
    }
    list.push(path.join(ROOT, "data"));
    const seen = new Set();
    return list.filter(p => {
        const r = path.resolve(p);
        if (seen.has(r) || r === path.resolve(USER_DATA_HOME))
            return false;
        seen.add(r);
        return true;
    });
})();
const LEGACY_STORAGE_CONFIG_CANDIDATES = (() => {
    const list = [];
    if (process.env.EMP_LEGACY_STORAGE_CONFIG_FILE) {
        String(process.env.EMP_LEGACY_STORAGE_CONFIG_FILE).split(path.delimiter).forEach(p => {
            const s = String(p || "").trim();
            if (s)
                list.push(path.resolve(s));
        });
    }
    list.push(path.join(ROOT, "storage-config.json"));
    const seen = new Set();
    return list.filter(p => {
        const r = path.resolve(p);
        if (seen.has(r))
            return false;
        seen.add(r);
        return true;
    });
})();
const STORAGE_CONFIG_FILE = process.env.STORAGE_CONFIG_FILE
    ? path.resolve(process.env.STORAGE_CONFIG_FILE)
    : path.join(USER_DATA_HOME, "storage-config.json");
const DEFAULT_DATA_DIR = process.env.DATA_DIR
    ? path.resolve(process.env.DATA_DIR)
    : USER_DATA_HOME;
const DEFAULT_BACKUP_DIR = process.env.BACKUP_DIR
    ? path.resolve(process.env.BACKUP_DIR)
    : path.join(DEFAULT_DATA_DIR, "backups");
let DATA_DIR = DEFAULT_DATA_DIR;
let UPLOADS_DIR = path.join(DATA_DIR, "uploads");
let BACKUP_DIR = DEFAULT_BACKUP_DIR;
let ACCOUNTS_FILE = path.join(DATA_DIR, "accounts.json");
let TOKENS_FILE = path.join(DATA_DIR, "tokens.json");
let PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
let CACHE_FILE = path.join(DATA_DIR, "cache.json");
let META_FILE = path.join(DATA_DIR, "meta.json");
let AUDIT_FILE = path.join(DATA_DIR, "audit.json");
let ORDERS_FILE = path.join(DATA_DIR, "orders.json");
let ORDER_COUNTERS_FILE = path.join(DATA_DIR, "order-counters.json");
let FEEDBACK_FILE = path.join(DATA_DIR, "feedback.json");
let API_KEYS_FILE = path.join(DATA_DIR, "api_keys.json");
let HOST_STATE_FILE = path.join(DATA_DIR, "host-state.json");
let HOST_KEY_FILE = path.join(DATA_DIR, "host-key.bin");
let ACCOUNTS_SIG_FILE = path.join(DATA_DIR, "accounts.sig");
let hostState = null;
let accountsTampered = false;
let pairCodePlain = "";
let PROJECT_ID = "";
let conflictUntil = 0;
const ACTIVE_INSTANCE = crypto.randomUUID();
/* 主机启动顺序（基线 §6）：先 listen -> 检查数据库 -> 完成迁移 -> API 就绪 -> 才广播 */
let HOST_READY = false;
let DISCOVERY_STARTED = false;
let HOST_HEALTH_STAGE = "db_unavailable";
function hostHealthStage() {
    if (!HOST_READY)
        return HOST_HEALTH_STAGE;
    if (needsPairing())
        return "pairing_required";
    return "ready";
}
function needsPairing() {
    // 仅对外共享（HOST 绑定到 0.0.0.0）且未完成配对时才要求配对；本机模式不要求。
    // 配对是可选增强，绝不作为安装 / 连接的前置门槛。
    return !!(hostState && !hostState.paired && HOST !== "127.0.0.1" && HOST !== "localhost");
}
/* 数据库可用性检查：目录可写且核心数据文件可读；迁移中/不可用时绝不对外宣告可用 */
function checkDatabaseReady() {
    try {
        if (!fs.existsSync(DATA_DIR))
            return "db_unavailable";
        fs.accessSync(DATA_DIR, fs.constants.W_OK | fs.constants.R_OK);
        const cache = path.join(DATA_DIR, "products.json");
        if (fs.existsSync(cache))
            JSON.parse(fs.readFileSync(cache, "utf8") || "[]");
        return "ready";
    }
    catch (e) {
        return "db_unavailable";
    }
}
const INDEX_FILE = path.join(ROOT, "index.html");
const CLIENT_DOWNLOAD_URL = String(process.env.CLIENT_DOWNLOAD_URL || "").trim();
const CLIENT_PACKAGE_RULES = [
    { id: "win-x64-setup", platform: "win", label: "Windows 安装程序（64 位）", match: /-win-x64-Setup\.exe$/i, mime: "application/vnd.microsoft.portable-executable" },
    { id: "mac-arm64-dmg", platform: "mac-arm64", label: "macOS 安装包（Apple Silicon）", match: /-mac-arm64\.dmg$/i, mime: "application/x-apple-diskimage" },
    { id: "mac-x64-dmg", platform: "mac-x64", label: "macOS 安装包（Intel）", match: /-mac-x64\.dmg$/i, mime: "application/x-apple-diskimage" },
    { id: "linux-amd64-deb", platform: "linux-deb", label: "Linux DEB（AMD64）", match: /-linux-amd64\.deb$/i, mime: "application/vnd.debian.binary-package" },
    { id: "linux-x86_64-appimage", platform: "linux-appimage", label: "Linux AppImage（x86_64）", match: /-linux-x86_64\.AppImage$/i, mime: "application/octet-stream" },
    { id: "android-apk", platform: "android", label: "Android 安装包（APK）", match: /-android\.apk$/i, mime: "application/vnd.android.package-archive" }
];
function getClientPackagesDir() {
    return process.env.CLIENT_PACKAGES_DIR
        ? path.resolve(process.env.CLIENT_PACKAGES_DIR)
        : path.join(DATA_DIR, "client-packages");
}
function listClientPackages() {
    const dir = getClientPackagesDir();
    const best = new Map();
    let entries = [];
    try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
    }
    catch (e) {
        entries = [];
    }
    for (const ent of entries) {
        if (!ent.isFile())
            continue;
        const fname = ent.name;
        const rule = CLIENT_PACKAGE_RULES.find(r => r.match.test(fname));
        if (!rule)
            continue;
        const fullPath = path.join(dir, fname);
        let size = 0;
        try {
            size = fs.statSync(fullPath).size;
        }
        catch (e) {
            continue;
        }
        const vm = fname.match(/(\d+\.\d+\.\d+)/);
        const pkg = {
            id: rule.id,
            platform: rule.platform,
            label: rule.label,
            version: vm ? vm[1] : "",
            filename: fname,
            size: size,
            mime: rule.mime,
            url: "/api/client-packages/download/" + encodeURIComponent(rule.id)
        };
        const prev = best.get(rule.id);
        if (!prev || pkg.version > prev.version || (pkg.version === prev.version && pkg.size > prev.size)) {
            best.set(rule.id, pkg);
        }
    }
    return { packages: Array.from(best.values()), externalUrl: CLIENT_DOWNLOAD_URL };
}
function findClientPackage(id) {
    return listClientPackages().packages.find(p => p.id === id) || null;
}
// 服务器部署包：零依赖打包程序文件与 Linux / NAS / 机房部署脚本，客户端向导内可直接下载
const DEPLOY_CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++)
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        t[i] = c >>> 0;
    }
    return t;
})();
function deployCrc32(buf) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++)
        c = DEPLOY_CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
}
function buildDeployZip() {
    const files = [];
    ["server.js", "VERSION", "index.html"].forEach(f => {
        const p = path.join(ROOT, f);
        if (fs.existsSync(p))
            files.push({ name: f, data: fs.readFileSync(p) });
    });
    ["assets", "deploy"].forEach(dir => {
        const scan = (abs, rel) => {
            let ents = [];
            try {
                ents = fs.readdirSync(abs, { withFileTypes: true });
            }
            catch (e) {
                return;
            }
            for (const ent of ents) {
                if (ent.name.startsWith("."))
                    continue;
                const full = path.join(abs, ent.name);
                const r = rel ? (rel + "/" + ent.name) : ent.name;
                if (ent.isDirectory())
                    scan(full, r);
                else if (ent.isFile())
                    files.push({ name: r, data: fs.readFileSync(full) });
            }
        };
        scan(path.join(ROOT, dir), dir);
    });
    const d = new Date();
    const dosTime = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | (Math.floor(d.getSeconds() / 2) & 31);
    const dosDate = (((Math.max(1980, d.getFullYear()) - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
    const locals = [], centrals = [];
    let offset = 0;
    for (const f of files) {
        const nameBuf = Buffer.from(f.name, "utf8");
        const crc = deployCrc32(f.data);
        const lh = Buffer.alloc(30);
        lh.writeUInt32LE(0x04034b50, 0);
        lh.writeUInt16LE(20, 4);
        lh.writeUInt16LE(0x0800, 6);
        lh.writeUInt16LE(0, 8);
        lh.writeUInt16LE(dosTime, 10);
        lh.writeUInt16LE(dosDate, 12);
        lh.writeUInt32LE(crc, 14);
        lh.writeUInt32LE(f.data.length, 18);
        lh.writeUInt32LE(f.data.length, 22);
        lh.writeUInt16LE(nameBuf.length, 26);
        lh.writeUInt16LE(0, 28);
        locals.push(lh, nameBuf, f.data);
        const ch = Buffer.alloc(46);
        ch.writeUInt32LE(0x02014b50, 0);
        ch.writeUInt16LE(20, 4);
        ch.writeUInt16LE(20, 6);
        ch.writeUInt16LE(0x0800, 8);
        ch.writeUInt16LE(0, 10);
        ch.writeUInt16LE(dosTime, 12);
        ch.writeUInt16LE(dosDate, 14);
        ch.writeUInt32LE(crc, 16);
        ch.writeUInt32LE(f.data.length, 20);
        ch.writeUInt32LE(f.data.length, 24);
        ch.writeUInt16LE(nameBuf.length, 28);
        ch.writeUInt16LE(0, 30);
        ch.writeUInt16LE(0, 32);
        ch.writeUInt16LE(0, 34);
        ch.writeUInt16LE(0, 36);
        ch.writeUInt32LE(0, 38);
        ch.writeUInt32LE(offset, 42);
        centrals.push(ch, nameBuf);
        offset += lh.length + nameBuf.length + f.data.length;
    }
    const cd = Buffer.concat(centrals);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(0, 4);
    eocd.writeUInt16LE(0, 6);
    eocd.writeUInt16LE(files.length, 8);
    eocd.writeUInt16LE(files.length, 10);
    eocd.writeUInt32LE(cd.length, 12);
    eocd.writeUInt32LE(offset, 16);
    eocd.writeUInt16LE(0, 20);
    return Buffer.concat([...locals, cd, eocd]);
}
const BUSINESS_JSON_FILES = [
    "products.json",
    "meta.json",
    "accounts.json",
    "orders.json",
    "audit.json",
    "cache.json",
    "api_keys.json"
];
function hasValidBusinessData(dir) {
    if (!dir || !fs.existsSync(dir))
        return false;
    for (const fname of BUSINESS_JSON_FILES) {
        const fp = path.join(dir, fname);
        if (!fs.existsSync(fp))
            continue;
        try {
            const raw = fs.readFileSync(fp, "utf8").trim();
            if (!raw)
                continue;
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed) && parsed.length > 0)
                return true;
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && Object.keys(parsed).length > 0)
                return true;
        }
        catch (e) { }
    }
    const upDir = path.join(dir, "uploads");
    if (fs.existsSync(upDir)) {
        try {
            const files = fs.readdirSync(upDir).filter(n => !n.startsWith("."));
            if (files.length > 0)
                return true;
        }
        catch (e) { }
    }
    return false;
}
function ensureDirWritable(dir, label) {
    try {
        fs.mkdirSync(dir, { recursive: true });
        const probe = path.join(dir, ".emp-write-test-" + process.pid + "-" + Date.now());
        fs.writeFileSync(probe, "ok");
        fs.unlinkSync(probe);
    }
    catch (e) {
        console.error("[致命错误] " + (label || "数据目录") + "不可写：" + dir + "（" + errMsg(e) + "）");
        process.exit(1);
    }
}
function readStorageConfigFile(filePath) {
    try {
        const j = JSON.parse(fs.readFileSync(filePath, "utf8"));
        return j && typeof j === "object" ? j : {};
    }
    catch (e) {
        return {};
    }
}
function readFirstLegacyStorageConfig() {
    for (const cfgPath of LEGACY_STORAGE_CONFIG_CANDIDATES) {
        if (path.resolve(cfgPath) === path.resolve(STORAGE_CONFIG_FILE))
            continue;
        const leg = readStorageConfigFile(cfgPath);
        if (leg.customDataDir || leg.dataDir)
            return { path: cfgPath, cfg: leg };
    }
    return null;
}
const SYNC_DIR_HINT = /onedrive|dropbox|google\s*drive|icloud|nutstore|坚果云|百度网盘|baidunetdisk|aliyundrive|阿里云盘|wps|同步|syncthing|nextcloud|tresorit|box/i;
/* 换电脑零配置：扫描常见网盘同步目录、移动硬盘/U 盘中的「EMP Data」 */
function getPortableDataCandidates() {
    const out = [];
    const seen = new Set();
    const push = (p) => {
        if (!p)
            return;
        const r = path.resolve(p);
        if (seen.has(r) || r === path.resolve(USER_DATA_HOME))
            return;
        seen.add(r);
        out.push(r);
    };
    const home = os.homedir();
    try {
        fs.readdirSync(home, { withFileTypes: true }).forEach(d => {
            if (!d.isDirectory() || !SYNC_DIR_HINT.test(d.name))
                return;
            const root = path.join(home, d.name);
            push(path.join(root, "EMP Data"));
            push(path.join(root, "EMP", "EMP Data"));
        });
    }
    catch (e) { }
    push(path.join(home, "Library", "Mobile Documents", "com~apple~CloudDocs", "EMP Data"));
    if (process.platform === "darwin") {
        try {
            fs.readdirSync("/Volumes").forEach(n => {
                if (n !== home)
                    push(path.join("/Volumes", n, "EMP Data"));
            });
        }
        catch (e) { }
    }
    else if (process.platform === "win32") {
        for (let c = 68; c <= 90; c++)
            push(path.join(String.fromCharCode(c) + ":\\", "EMP Data"));
    }
    else {
        ["/mnt", "/media"].forEach(base => {
            try {
                fs.readdirSync(base).forEach(n => push(path.join(base, n, "EMP Data")));
            }
            catch (e) { }
        });
    }
    return out;
}
function readStorageConfig() {
    const cur = readStorageConfigFile(STORAGE_CONFIG_FILE);
    if (cur.customDataDir || cur.dataDir)
        return cur;
    const leg = readFirstLegacyStorageConfig();
    return leg ? leg.cfg : cur;
}
function formatMigrationStamp() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, "0");
    return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds());
}
function initExternalStorageAndMigrate() {
    if (process.env.DATA_DIR) {
        ensureDirWritable(DEFAULT_DATA_DIR, "DATA_DIR 数据目录");
        return;
    }
    // 1. 先判外部存储配置（USER_DATA_HOME/storage-config.json 或旧 storage-config.json）：
    // 只要已配置外部目录（如 NAS / 外接硬盘），直接信任配置并跳过 ROOT/data 迁移，避免 NAS 离线时产生多余副本或无条件创建用户文档目录
    const curCfg = readStorageConfigFile(STORAGE_CONFIG_FILE);
    const curCustomDir = String(curCfg.customDataDir || curCfg.dataDir || "").trim();
    if (curCustomDir && path.resolve(curCustomDir) !== path.resolve(USER_DATA_HOME)) {
        // 便携数据目录（同步盘/移动硬盘）暂时拔掉或离线时，回退到本机默认目录，不产生空壳副本
        if (curCfg.adoptedFrom === "portable-data" && !fs.existsSync(curCustomDir)) {
            try {
                fs.unlinkSync(STORAGE_CONFIG_FILE);
            }
            catch (e) { }
        }
        else {
            return;
        }
    }
    const legHit = readFirstLegacyStorageConfig();
    const legCustomDir = legHit ? String(legHit.cfg.customDataDir || legHit.cfg.dataDir || "").trim() : "";
    if (legCustomDir && path.resolve(legCustomDir) !== path.resolve(USER_DATA_HOME)) {
        ensureDirWritable(path.dirname(STORAGE_CONFIG_FILE), "配置目录");
        try {
            fs.writeFileSync(STORAGE_CONFIG_FILE, JSON.stringify({
                customDataDir: path.resolve(legCustomDir),
                migratedFrom: legHit.path,
                updatedAt: new Date().toISOString()
            }, null, 2));
        }
        catch (e) {
            console.error("[致命错误] 无法保存外部存储配置到 " + STORAGE_CONFIG_FILE + "：" + errMsg(e));
            process.exit(1);
        }
        return;
    }
    // 2. 再判外置目录是否已有有效业务数据（非空数组/非空对象或有 uploads 文件）：只要有，立即跳过迁移
    if (hasValidBusinessData(USER_DATA_HOME)) {
        ensureDirWritable(USER_DATA_HOME, "默认数据目录");
        const markerFile = path.join(USER_DATA_HOME, ".migrated");
        if (!fs.existsSync(markerFile)) {
            try {
                fs.writeFileSync(markerFile, JSON.stringify({ detectedAt: new Date().toISOString(), reason: "existing-valid-data" }, null, 2));
            }
            catch (e) { }
        }
        return;
    }
    ensureDirWritable(USER_DATA_HOME, "默认数据目录");
    // 3. 本机无数据时，自动接管同步盘 / 移动硬盘里的「EMP Data」，账号与数据随人走
    const portableDir = getPortableDataCandidates().find(dir => hasValidBusinessData(dir));
    if (portableDir) {
        try {
            fs.writeFileSync(STORAGE_CONFIG_FILE, JSON.stringify({
                customDataDir: portableDir,
                adoptedFrom: "portable-data",
                updatedAt: new Date().toISOString()
            }, null, 2));
            console.log("[便携数据] 已自动接管：" + portableDir);
        }
        catch (e) {
            console.warn("[便携数据] 无法写入外部存储配置：" + errMsg(e));
        }
        return;
    }
    // 4. 仅当外置目录无有效数据、且未配置外部目录时，才依次检查候选旧 data/ 目录并迁移
    const legacySource = LEGACY_DATA_CANDIDATES.find(dir => hasValidBusinessData(dir));
    if (legacySource) {
        const backupDir = path.join(path.dirname(USER_DATA_HOME), "EMP Data.migration-backup-" + formatMigrationStamp());
        try {
            console.log("[数据迁移] 检测到旧版数据目录：" + legacySource);
            console.log("[数据迁移] 正在生成迁移前备份：" + backupDir);
            fs.cpSync(legacySource, backupDir, { recursive: true, force: false });
            console.log("[数据迁移] 正在复制数据至外置目录：" + USER_DATA_HOME);
            fs.cpSync(legacySource, USER_DATA_HOME, { recursive: true, force: true });
            if (!hasValidBusinessData(USER_DATA_HOME)) {
                throw new Error("迁移校验未通过：目标目录未检测到有效业务数据");
            }
            fs.writeFileSync(path.join(USER_DATA_HOME, ".migrated"), JSON.stringify({
                migratedAt: new Date().toISOString(),
                source: legacySource,
                backup: backupDir
            }, null, 2));
            console.log("[数据迁移] 迁移完成，旧目录已保留未删除。");
        }
        catch (e) {
            console.error("[致命错误] 数据迁移失败，已中止启动（源数据未删除）：" + errMsg(e));
            process.exit(1);
        }
    }
}
// 项目编号：随数据目录走，用来识别同一套库，防止连错库或误建空库
function initProjectIdentity() {
    const marker = path.join(DATA_DIR, "project-id.txt");
    const pattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
    if (PROJECT_ID && fs.existsSync(marker) && fs.readFileSync(marker, "utf8").trim() === PROJECT_ID)
        return PROJECT_ID;
    if (fs.existsSync(marker)) {
        const saved = fs.readFileSync(marker, "utf8").trim();
        if (!pattern.test(saved))
            throw new Error("项目编号异常，请恢复原 data/project-id.txt 后再启动");
        PROJECT_ID = saved;
        return PROJECT_ID;
    }
    const hasBusiness = ["accounts.json", "products.json", "orders.json", "meta.json", "audit.json", "cache.json", "accounts.sig"]
        .some(f => fs.existsSync(path.join(DATA_DIR, f))) ||
        (fs.existsSync(UPLOADS_DIR) && fs.readdirSync(UPLOADS_DIR).length > 0) ||
        (fs.existsSync(BACKUP_DIR) && fs.readdirSync(BACKUP_DIR).some(f => f.endsWith(".zip")));
    // 旧版自动迁移过来的数据（有 .migrated 标记）首次启动时补发编号，避免升级卡住；其余缺编号的已有库拒绝启动
    if (hasBusiness && !PROJECT_ID && !fs.existsSync(path.join(DATA_DIR, ".migrated"))) {
        throw new Error("检测到已有业务数据但缺少项目编号（project-id.txt），请恢复原备份或指向正确的数据目录，切勿重新注册");
    }
    const id = PROJECT_ID || crypto.randomUUID();
    writeTextAtomic(marker, id + "\n");
    PROJECT_ID = id;
    return PROJECT_ID;
}
function applyDataPaths(customDir) {
    const clean = String(customDir || "").trim();
    const isCustom = !!(clean && path.resolve(clean) !== path.resolve(DEFAULT_DATA_DIR));
    DATA_DIR = isCustom ? path.resolve(clean) : DEFAULT_DATA_DIR;
    UPLOADS_DIR = path.join(DATA_DIR, "uploads");
    BACKUP_DIR = process.env.BACKUP_DIR ? path.resolve(process.env.BACKUP_DIR) : path.join(DATA_DIR, "backups");
    ACCOUNTS_FILE = path.join(DATA_DIR, "accounts.json");
    TOKENS_FILE = path.join(DATA_DIR, "tokens.json");
    PRODUCTS_FILE = path.join(DATA_DIR, "products.json");
    CACHE_FILE = path.join(DATA_DIR, "cache.json");
    META_FILE = path.join(DATA_DIR, "meta.json");
    AUDIT_FILE = path.join(DATA_DIR, "audit.json");
    ORDERS_FILE = path.join(DATA_DIR, "orders.json");
    ORDER_COUNTERS_FILE = path.join(DATA_DIR, "order-counters.json");
    FEEDBACK_FILE = path.join(DATA_DIR, "feedback.json");
    API_KEYS_FILE = path.join(DATA_DIR, "api_keys.json");
    HOST_STATE_FILE = path.join(DATA_DIR, "host-state.json");
    HOST_KEY_FILE = path.join(DATA_DIR, "host-key.bin");
    ACCOUNTS_SIG_FILE = path.join(DATA_DIR, "accounts.sig");
    ensureDirWritable(DATA_DIR, "数据目录");
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
    initProjectIdentity();
}
initExternalStorageAndMigrate();
const initCfg = readStorageConfig();
applyDataPaths(process.env.DATA_DIR ? "" : (initCfg.customDataDir || initCfg.dataDir));
initHostState();
const TEXT_FIELDS = ["产品货号", "产品中文名称", "SKU号", "产品规格", "成本单位", "负责人", "备注", "小包装", "装箱规格", "录入账号"];
const IMAGE_FIELDS = ["产品主图", "产品SKU图"];
const REQUIRED = ["产品货号", "产品中文名称", "产品规格", "成本货币", "成本单位"];
function recordKeyOf(r) {
    const code = String((r && r["产品货号"]) || "").trim();
    const sku = String((r && r["SKU号"]) || "").trim();
    return sku ? (code + "::" + sku) : code;
}
function findRecordByKey(records, rawKey) {
    const k = String(rawKey || "").trim();
    return records.find(r => recordKeyOf(r) === k) || records.find(r => String(r["产品货号"] || "").trim() === k) || null;
}
const CURRENCIES = ["RMB", "USD", "EUR", "GBP", "JPY"];
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const UPLOAD_MIMES = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif"
};
const MIME_TO_EXT = {
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/webp": ".webp",
    "image/gif": ".gif"
};
const DEFAULT_ROLES = [
    {
        id: "admin", name: "管理员（老板）", builtin: true, desc: "拥有系统全部权限，可开通分配所有员工账号与自定义岗位权限",
        permissions: ["*"], manageableRoles: ["*"]
    },
    {
        id: "manager", name: "主管（经理）", builtin: true, desc: "统筹业务与仓库，可开通分配下层员工账号（含业务员、仓管、收发货员）",
        permissions: ["prod:view", "prod:create", "prod:edit", "prod:delete", "inv:in", "inv:out", "inv:adjust", "tax:manage", "po:manage", "bill:manage", "barcode:print", "io:export", "acct:manage"],
        manageableRoles: ["sales", "wh_manager", "receiver", "shipper"]
    },
    {
        id: "sales", name: "业务员", builtin: true, desc: "负责商品资料建档、编辑删除、分类供应商维护、下单与条码打印",
        permissions: ["prod:view", "prod:create", "prod:edit", "prod:delete", "tax:manage", "po:manage", "barcode:print", "io:export"],
        manageableRoles: []
    },
    {
        id: "wh_manager", name: "仓管", builtin: true, desc: "负责仓库日常出入库盘点、录入基础数据，并可开通分配仓库工人账号",
        permissions: ["prod:view", "prod:create", "inv:in", "inv:out", "inv:adjust", "barcode:print", "acct:manage"],
        manageableRoles: ["receiver", "shipper"]
    },
    {
        id: "receiver", name: "收货员", builtin: true, desc: "仓库工人：仅录入基础产品数据、扫码入库及打印条码",
        permissions: ["prod:view", "prod:create", "inv:in", "barcode:print"],
        manageableRoles: []
    },
    {
        id: "shipper", name: "发货员", builtin: true, desc: "仓库工人：仅录入基础产品数据、扫码出库及打印条码",
        permissions: ["prod:view", "prod:create", "inv:out", "barcode:print"],
        manageableRoles: []
    },
    {
        id: "viewer", name: "只读访客", builtin: true, desc: "仅可浏览数据，不可修改或导出",
        permissions: ["prod:view"],
        manageableRoles: []
    }
];
const DEFAULT_COMPANY = {
    name: "示例企业有限公司",
    enName: "Example Enterprise Co., Ltd.",
    address: "",
    contact: "",
    phone: "",
    email: "",
    warehouseText: "",
    warehouseContact: "",
    orderPrefix: "",
    logos: []
};
const COMPANY_LOGO_SLOTS = new Set(["auto", "mark", "full_light", "full_dark", "print", "hero"]);
function isValidLogoUrl(v) {
    const s = String(v || "").trim();
    if (!s)
        return false;
    if (/^(?:\/|data\/)?uploads\/[a-zA-Z0-9._-]+$/i.test(s))
        return true;
    if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i.test(s) && s.length <= 4 * 1024 * 1024)
        return true;
    try {
        const u = new URL(s);
        return /^https?:$/i.test(u.protocol);
    }
    catch (e) {
        return false;
    }
}
function normalizeCompanyLogos(raw) {
    if (!Array.isArray(raw))
        return [];
    const out = [];
    for (let i = 0; i < raw.length && out.length < 5; i++) {
        const item = raw[i];
        if (!item || typeof item !== "object")
            continue;
        const url = String(item.url || "").trim();
        if (!isValidLogoUrl(url))
            continue;
        const w = Math.max(0, Math.round(Number(item.width) || 0));
        const h = Math.max(0, Math.round(Number(item.height) || 0));
        const aspect = Number.isFinite(Number(item.aspect)) && Number(item.aspect) > 0
            ? Math.round(Number(item.aspect) * 100) / 100
            : (w > 0 && h > 0 ? Math.round((w / h) * 100) / 100 : 1);
        const lum = Number.isFinite(Number(item.luminance))
            ? Math.min(1, Math.max(0, Math.round(Number(item.luminance) * 1000) / 1000))
            : 0.35;
        const slot = COMPANY_LOGO_SLOTS.has(String(item.slot || "")) ? String(item.slot) : "auto";
        out.push({
            id: String(item.id || ("logo_" + Date.now() + "_" + i)).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || ("logo_" + i),
            url,
            name: String(item.name || "").trim().slice(0, 100),
            width: w,
            height: h,
            aspect,
            luminance: lum,
            slot
        });
    }
    return out;
}
function normalizeCompany(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    return {
        name: String(src.name != null ? src.name : DEFAULT_COMPANY.name).trim().slice(0, 120),
        enName: String(src.enName != null ? src.enName : DEFAULT_COMPANY.enName).trim().slice(0, 140),
        address: String(src.address || "").trim().slice(0, 200),
        contact: String(src.contact || "").trim().slice(0, 80),
        phone: String(src.phone || "").trim().slice(0, 60),
        email: String(src.email || "").trim().slice(0, 120),
        warehouseText: String(src.warehouseText || "").trim().slice(0, 240),
        warehouseContact: String(src.warehouseContact || "").trim().slice(0, 120),
        orderPrefix: String(src.orderPrefix || "").trim().slice(0, 6),
        logos: normalizeCompanyLogos(src.logos)
    };
}
const DEFAULT_PO_COLUMNS = [
    { key: "index", label: "序号", visible: true, width: 6, align: "center" },
    { key: "code", label: "产品货号", visible: true, width: 11, align: "center" },
    { key: "name", label: "产品名称", visible: true, width: 17, align: "left" },
    { key: "image", label: "图片", visible: false, width: 12, align: "center" },
    { key: "sku", label: "SKU号", visible: false, width: 8, align: "center" },
    { key: "spec", label: "规格型号", visible: true, width: 16, align: "left" },
    { key: "pack", label: "包装", visible: false, width: 8, align: "center" },
    { key: "qty", label: "数量", visible: true, width: 9, align: "right" },
    { key: "unit", label: "单位", visible: true, width: 6, align: "center" },
    { key: "unitPrice", label: "单价", visible: true, width: 11, align: "right" },
    { key: "subtotal", label: "金额", visible: true, width: 12, align: "right" },
    { key: "note", label: "备注", visible: true, width: 12, align: "left" }
];
const PO_EL_KINDS = new Set(["text", "logo", "hline", "vline", "rect", "table", "items_table", "barcode"]);
const PO_LINE_STYLES = new Set(["solid", "dashed", "dotted", "double"]);
const PO_ALIGNS = new Set(["left", "center", "right"]);
const PO_VALIGNS = new Set(["top", "middle", "bottom"]);
const PO_BORDER_MODES = new Set(["all", "outer", "horizontal", "none"]);
function safeHexColor(val, fallback) {
    const s = String(val || "").trim();
    if (s === "" && fallback === "")
        return "";
    return /^#[0-9A-Fa-f]{6}$/.test(s) ? s.toUpperCase() : fallback;
}
function clampNum(val, min, max, def) {
    const n = Number(val);
    if (!Number.isFinite(n))
        return def;
    return Math.min(max, Math.max(min, Math.round(n * 10) / 10));
}
function normalizePoItemsColumns(rawCols) {
    const byKey = new Map(DEFAULT_PO_COLUMNS.map(c => [c.key, c]));
    const list = Array.isArray(rawCols) ? rawCols : [];
    const seen = new Set();
    const cols = [];
    list.forEach(c => {
        if (!c || typeof c !== "object")
            return;
        const def = byKey.get(String(c.key || ""));
        if (!def || seen.has(def.key))
            return;
        seen.add(def.key);
        cols.push({
            key: def.key,
            label: String(c.label != null ? c.label : def.label).trim().slice(0, 40) || def.label,
            visible: c.visible !== false,
            width: clampNum(c.width, 2, 60, def.width),
            align: PO_ALIGNS.has(String(c.align || "")) ? String(c.align) : def.align
        });
    });
    DEFAULT_PO_COLUMNS.forEach(def => {
        if (!seen.has(def.key))
            cols.push(Object.assign({}, def));
    });
    if (!cols.some(c => c.visible))
        cols[0].visible = true;
    return cols;
}
function normalizePoElement(raw, idx) {
    if (!raw || typeof raw !== "object")
        return null;
    const kind = PO_EL_KINDS.has(String(raw.kind || "")) ? String(raw.kind) : "";
    if (!kind)
        return null;
    const base = {
        id: String(raw.id || ("el_" + idx)).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 48) || ("el_" + idx),
        kind,
        x: clampNum(raw.x, 0, 780, 32),
        y: clampNum(raw.y, 0, 1110, 32),
        w: clampNum(raw.w, 8, 794, 160),
        h: clampNum(raw.h, 2, 1100, 36)
    };
    if (kind === "text") {
        return Object.assign(base, {
            text: String(raw.text || "").replace(/\r\n/g, "\n").slice(0, 2000),
            fontSize: clampNum(raw.fontSize, 8, 48, 12),
            fontWeight: raw.fontWeight === "bold" ? "bold" : "normal",
            color: safeHexColor(raw.color, "#111111"),
            bgColor: safeHexColor(raw.bgColor, ""),
            borderColor: safeHexColor(raw.borderColor, ""),
            borderWidth: clampNum(raw.borderWidth, 0, 4, 0),
            align: PO_ALIGNS.has(String(raw.align || "")) ? String(raw.align) : "left",
            valign: PO_VALIGNS.has(String(raw.valign || "")) ? String(raw.valign) : "top",
            padding: clampNum(raw.padding, 0, 24, 2),
            letterSpacing: clampNum(raw.letterSpacing, 0, 20, 0)
        });
    }
    if (kind === "hline" || kind === "vline") {
        return Object.assign(base, {
            color: safeHexColor(raw.color, "#1F2937"),
            thickness: clampNum(raw.thickness, 1, 8, 1),
            lineStyle: PO_LINE_STYLES.has(String(raw.lineStyle || "")) ? String(raw.lineStyle) : "solid"
        });
    }
    if (kind === "rect") {
        return Object.assign(base, {
            borderColor: safeHexColor(raw.borderColor, "#334155"),
            borderWidth: clampNum(raw.borderWidth, 0, 6, 1),
            borderStyle: PO_LINE_STYLES.has(String(raw.borderStyle || "")) ? String(raw.borderStyle) : "solid",
            fillColor: safeHexColor(raw.fillColor, ""),
            radius: clampNum(raw.radius, 0, 24, 0)
        });
    }
    if (kind === "logo") {
        return Object.assign(base, {
            fit: PO_ALIGNS.has(String(raw.fit || "")) ? String(raw.fit) : "left"
        });
    }
    if (kind === "barcode") {
        return Object.assign(base, {
            value: String(raw.value || "{{order.orderNo}}").slice(0, 120),
            showText: raw.showText !== false
        });
    }
    if (kind === "table") {
        const rows = Math.min(15, Math.max(1, Math.round(Number(raw.rows) || 3)));
        const cols = Math.min(10, Math.max(1, Math.round(Number(raw.cols) || 4)));
        const colWidths = Array.from({ length: cols }, (_, c) => clampNum(Array.isArray(raw.colWidths) ? raw.colWidths[c] : null, 5, 80, Math.round((100 / cols) * 10) / 10));
        const cells = [];
        for (let r = 0; r < rows; r++) {
            const rowArr = [];
            const srcRow = Array.isArray(raw.cells) && Array.isArray(raw.cells[r]) ? raw.cells[r] : [];
            for (let c = 0; c < cols; c++) {
                const cell = srcRow[c] && typeof srcRow[c] === "object" ? srcRow[c] : {};
                rowArr.push({
                    text: String(cell.text || "").replace(/\r\n/g, "\n").slice(0, 400),
                    bold: !!cell.bold,
                    bg: safeHexColor(cell.bg, ""),
                    color: safeHexColor(cell.color, "#111111"),
                    align: PO_ALIGNS.has(String(cell.align || "")) ? String(cell.align) : "left",
                    colSpan: Math.min(cols - c, Math.max(1, Math.round(Number(cell.colSpan) || 1))),
                    rowSpan: Math.min(rows - r, Math.max(1, Math.round(Number(cell.rowSpan) || 1))),
                    hidden: !!cell.hidden
                });
            }
            cells.push(rowArr);
        }
        return Object.assign(base, {
            rows,
            cols,
            colWidths,
            borderColor: safeHexColor(raw.borderColor, "#94A3B8"),
            borderWidth: clampNum(raw.borderWidth, 1, 3, 1),
            borderMode: PO_BORDER_MODES.has(String(raw.borderMode || "")) ? String(raw.borderMode) : "all",
            fontSize: clampNum(raw.fontSize, 8, 20, 11),
            cells
        });
    }
    return Object.assign(base, {
        headerBg: safeHexColor(raw.headerBg, "#1E293B"),
        headerColor: safeHexColor(raw.headerColor, "#FFFFFF"),
        borderColor: safeHexColor(raw.borderColor, "#CBD5E1"),
        fontSize: clampNum(raw.fontSize, 8, 16, 11),
        rowHeight: clampNum(raw.rowHeight, 26, 140, 36),
        showTotalRow: raw.showTotalRow !== false,
        totalLabel: String(raw.totalLabel != null ? raw.totalLabel : "合计金额").trim().slice(0, 40) || "合计金额",
        showUpperTotal: raw.showUpperTotal !== false,
        minEmptyRows: Math.min(15, Math.max(0, Math.round(Number(raw.minEmptyRows) || 0))),
        columns: normalizePoItemsColumns(raw.columns)
    });
}
function normalizePoTemplateDoc(raw, idx) {
    const src = raw && typeof raw === "object" ? raw : {};
    const els = Array.isArray(src.elements)
        ? src.elements.slice(0, 150).map((e, i) => normalizePoElement(e, i)).filter(Boolean)
        : [];
    return {
        id: String(src.id || ("tpl_custom_" + (idx || 0))).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64) || ("tpl_custom_" + (idx || 0)),
        name: String(src.name || "自定义订货单模板").trim().slice(0, 60) || "自定义订货单模板",
        desc: String(src.desc || "").trim().slice(0, 140),
        builtin: !!src.builtin,
        pageWidth: 794,
        pageHeight: 1123,
        fontFamily: src.fontFamily === "classic" ? "classic" : "sans",
        elements: els
    };
}
function normalizePoTemplateList(raw) {
    if (!Array.isArray(raw))
        return [];
    const out = [];
    const seen = new Set();
    for (let i = 0; i < raw.length && out.length < 20; i++) {
        const doc = normalizePoTemplateDoc(raw[i], i);
        if (seen.has(doc.id))
            continue;
        seen.add(doc.id);
        out.push(doc);
    }
    return out;
}
const DEFAULT_META = {
    categories: [],
    tags: [],
    suppliers: [],
    shelves: [],
    productExt: {},
    savedViews: [],
    monthlyBills: {},
    company: Object.assign({}, DEFAULT_COMPANY),
    activePoTemplateId: "tpl_classic_cn",
    poTemplates: [],
    roles: JSON.parse(JSON.stringify(DEFAULT_ROLES))
};
function mergeRoles(rawRoles) {
    const list = Array.isArray(rawRoles) ? rawRoles : [];
    const byId = new Map(list.filter(r => r && r.id).map(r => [r.id, r]));
    const out = DEFAULT_ROLES.map(def => {
        const saved = byId.get(def.id);
        if (!saved)
            return JSON.parse(JSON.stringify(def));
        return {
            id: def.id,
            name: String(saved.name || def.name),
            builtin: true,
            desc: String(saved.desc || def.desc),
            permissions: def.id === "admin" ? ["*"] : (Array.isArray(saved.permissions) ? saved.permissions : def.permissions.slice()),
            manageableRoles: def.id === "admin" ? ["*"] : (Array.isArray(saved.manageableRoles) ? saved.manageableRoles : def.manageableRoles.slice())
        };
    });
    list.forEach(r => {
        if (r && r.id && !DEFAULT_ROLES.some(d => d.id === r.id)) {
            out.push({
                id: String(r.id),
                name: String(r.name || r.id),
                builtin: false,
                desc: String(r.desc || ""),
                permissions: Array.isArray(r.permissions) ? r.permissions : ["prod:view"],
                manageableRoles: Array.isArray(r.manageableRoles) ? r.manageableRoles : []
            });
        }
    });
    return out;
}
function loadMeta() {
    const m = readJson(META_FILE, null);
    if (m && typeof m === "object") {
        return {
            categories: Array.isArray(m.categories) ? m.categories : DEFAULT_META.categories.slice(),
            tags: Array.isArray(m.tags) ? m.tags : DEFAULT_META.tags.slice(),
            suppliers: Array.isArray(m.suppliers) ? m.suppliers : DEFAULT_META.suppliers.slice(),
            shelves: Array.isArray(m.shelves) ? m.shelves : DEFAULT_META.shelves.slice(),
            productExt: m.productExt && typeof m.productExt === "object" ? m.productExt : {},
            savedViews: Array.isArray(m.savedViews) ? m.savedViews : [],
            monthlyBills: m.monthlyBills && typeof m.monthlyBills === "object" ? m.monthlyBills : {},
            company: normalizeCompany(m.company),
            activePoTemplateId: String(m.activePoTemplateId || "tpl_classic_cn").trim().slice(0, 64) || "tpl_classic_cn",
            poTemplates: normalizePoTemplateList(m.poTemplates),
            roles: mergeRoles(m.roles)
        };
    }
    const init = JSON.parse(JSON.stringify(DEFAULT_META));
    writeJsonAtomic(META_FILE, init);
    return init;
}
function normalizeRoleId(roleId) {
    return roleId === "staff" ? "sales" : (roleId || "sales");
}
function getRoleObj(roleId) {
    const roles = loadMeta().roles;
    const rid = normalizeRoleId(roleId);
    return roles.find(r => r.id === rid) || roles.find(r => r.id === "viewer") || DEFAULT_ROLES[0];
}
function hasPerm(user, perm) {
    if (!user)
        return false;
    const role = getRoleObj(user.role);
    const perms = Array.isArray(role.permissions) ? role.permissions : [];
    return perms.includes("*") || perms.includes(perm);
}
function getManageableRoleIds(user) {
    if (!user)
        return [];
    const roles = loadMeta().roles;
    const actor = getRoleObj(user.role);
    const list = Array.isArray(actor.manageableRoles) ? actor.manageableRoles : [];
    if (list.includes("*"))
        return roles.map(r => r.id);
    const set = new Set(list);
    if (actor.id === "manager") {
        roles.forEach(r => { if (!r.builtin)
            set.add(r.id); });
    }
    return Array.from(set);
}
function canManageTargetRole(user, targetRoleId) {
    return getManageableRoleIds(user).includes(normalizeRoleId(targetRoleId));
}
function loadOrders() {
    const arr = readJson(ORDERS_FILE, []);
    return Array.isArray(arr) ? arr : [];
}
/* 局域网 IP、多设备实时推送（SSE）与纯 Node ZIP 打包器 */
function getLanIps() {
    const nets = os.networkInterfaces();
    const ips = [];
    Object.keys(nets).forEach(name => {
        (nets[name] || []).forEach(n => {
            if (n.family === "IPv4" && !n.internal)
                ips.push(n.address);
        });
    });
    return ips;
}
const sseClients = new Set();
function broadcastChange(scope) {
    if (!sseClients.size)
        return;
    const payload = "event: change\ndata: " + JSON.stringify({ scope: scope || "all", ts: Date.now() }) + "\n\n";
    sseClients.forEach(res => {
        try {
            res.write(payload);
        }
        catch (e) {
            sseClients.delete(res);
        }
    });
}
setInterval(() => {
    sseClients.forEach(res => {
        try {
            res.write(": ping\n\n");
        }
        catch (e) {
            sseClients.delete(res);
        }
    });
}, 25000).unref();
const CRC32_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++)
            c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        t[i] = c >>> 0;
    }
    return t;
})();
function crc32(buf) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < buf.length; i++)
        c = CRC32_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
}
function buildZipBuffer(entries) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    entries.forEach(e => {
        const nameBuf = Buffer.from(String(e.name).replace(/\\/g, "/"), "utf8");
        const dataBuf = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data || "");
        const crc = crc32(dataBuf);
        const lfh = Buffer.alloc(30);
        lfh.writeUInt32LE(0x04034b50, 0);
        lfh.writeUInt16LE(20, 4);
        lfh.writeUInt16LE(0x0800, 6);
        lfh.writeUInt16LE(0, 8);
        lfh.writeUInt32LE(crc, 14);
        lfh.writeUInt32LE(dataBuf.length, 18);
        lfh.writeUInt32LE(dataBuf.length, 22);
        lfh.writeUInt16LE(nameBuf.length, 26);
        localParts.push(lfh, nameBuf, dataBuf);
        const cdfh = Buffer.alloc(46);
        cdfh.writeUInt32LE(0x02014b50, 0);
        cdfh.writeUInt16LE(20, 4);
        cdfh.writeUInt16LE(20, 6);
        cdfh.writeUInt16LE(0x0800, 8);
        cdfh.writeUInt16LE(0, 10);
        cdfh.writeUInt32LE(crc, 16);
        cdfh.writeUInt32LE(dataBuf.length, 20);
        cdfh.writeUInt32LE(dataBuf.length, 24);
        cdfh.writeUInt16LE(nameBuf.length, 28);
        cdfh.writeUInt32LE(offset, 42);
        centralParts.push(cdfh, nameBuf);
        offset += 30 + nameBuf.length + dataBuf.length;
    });
    const centralBuf = Buffer.concat(centralParts);
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(entries.length, 8);
    eocd.writeUInt16LE(entries.length, 10);
    eocd.writeUInt32LE(centralBuf.length, 12);
    eocd.writeUInt32LE(offset, 16);
    return Buffer.concat(localParts.concat([centralBuf, eocd]));
}
function saveOrders(arr) {
    writeJsonAtomic(ORDERS_FILE, arr);
    broadcastChange("orders");
}
function saveMeta(m) {
    writeJsonAtomic(META_FILE, m);
    broadcastChange("meta");
}
function loadAudit() {
    const arr = readJson(AUDIT_FILE, []);
    return Array.isArray(arr) ? arr : [];
}
function appendAudit(entry) {
    const arr = loadAudit();
    const item = Object.assign({
        id: "log_" + Date.now() + "_" + crypto.randomBytes(3).toString("hex"),
        time: stamp()
    }, entry);
    item.prevHash = String(arr[0] && arr[0].hash || "");
    item.hash = crypto.createHash("sha256").update(item.prevHash + JSON.stringify(item)).digest("hex");
    arr.unshift(item);
    if (arr.length > 1000)
        arr.length = 1000;
    writeJsonAtomic(AUDIT_FILE, arr);
    return item;
}
const ORDER_PREFIX_SUGGESTION = "EMP";
/* 允许的字符集：大写字母去掉 I/L/O，数字去掉 0/1（易混淆），共 2–6 位 */
const ORDER_PREFIX_ALLOWED = /^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{2,6}$/;
const ORDER_CONFUSABLE = /[0O1IL]/;
const ORDER_SEQ_WIDTH = 4;
/* 当前只有一种单据类型，单号省略该段；计数表与订单结构均预留 doc_type */
const ORDER_DOC_TYPE_DEFAULT = "";
let orderTxQueue = Promise.resolve();
function withOrderTx(fn) {
    const run = orderTxQueue.then(() => fn());
    orderTxQueue = run.then(() => undefined, () => undefined);
    return run;
}
function validateOrderPrefix(raw) {
    const s = String(raw == null ? "" : raw).trim();
    if (!s)
        throw httpErr(400, "公司前缀不能为空（可使用建议值 " + ORDER_PREFIX_SUGGESTION + "）");
    if (ORDER_CONFUSABLE.test(s))
        throw httpErr(400, "公司前缀不能包含易混淆字符 0 / O / 1 / I / L");
    if (!ORDER_PREFIX_ALLOWED.test(s))
        throw httpErr(400, "公司前缀须为 2–6 位大写字母或数字，且不含 0/O、1/I/L；禁止中文、空格、连字符及其他符号");
    return s;
}
function normalizeBizDate(raw) {
    const s = String(raw || "").trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s))
        return s;
    return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}
function buildOrderNo(prefix, docType, bizDate, seq) {
    const parts = [prefix];
    if (docType)
        parts.push(docType);
    parts.push(bizDate.replace(/-/g, ""), String(seq).padStart(ORDER_SEQ_WIDTH, "0"));
    return parts.join("-");
}
/* 中文公司名只留在 company.name / enName，绝不参与单号拼接 */
function loadOrderPrefix() {
    const p = String(asRecord(loadMeta().company).orderPrefix || "").trim();
    if (!p)
        return ORDER_PREFIX_SUGGESTION;
    try {
        return validateOrderPrefix(p);
    }
    catch (e) {
        return ORDER_PREFIX_SUGGESTION;
    } // 外部篡改 meta 时防御性回退到建议值
}
function loadOrderCounters() {
    const arr = readJson(ORDER_COUNTERS_FILE, []);
    const list = Array.isArray(arr) ? arr.filter(c => c && typeof c === "object") : [];
    return list;
}
function saveOrderCounters(list) { writeJsonAtomic(ORDER_COUNTERS_FILE, list); }
function counterKey(prefix, docType, bizDate) {
    return prefix + "|" + docType + "|" + bizDate;
}
function findCounter(list, prefix, docType, bizDate) {
    return list.find(c => counterKey(String(c.company_prefix || ""), String(c.doc_type || ""), String(c.biz_date || "")) === counterKey(prefix, docType, bizDate));
}
/** UPSERT ... RETURNING 等价：在内存计数表上占位并返回本次序号，落盘由调用方在同一临界区完成 */
function upsertCounterReturning(list, prefix, docType, bizDate, floorSeq) {
    const c = findCounter(list, prefix, docType, bizDate);
    const floor = Math.max(1, Math.round(Number(floorSeq) || 1));
    const seq = c ? Math.max(floor, Math.round(Number(c.next_seq) || 1)) : floor;
    const entry = c || { company_prefix: prefix, doc_type: docType, biz_date: bizDate, next_seq: 1, updatedAt: "" };
    entry.next_seq = seq + 1;
    entry.updatedAt = stamp();
    if (!c)
        list.push(entry);
    return seq;
}
/** 启动自愈：导入数据/异常中断后计数可能落后，按订单里已发的序号把计数推进到 max+1 */
function reconcileOrderCounters() {
    return withOrderTx(() => {
        const list = loadOrderCounters();
        const orders = loadOrders();
        let fixed = 0;
        orders.forEach(o => {
            const r = asRecord(o);
            const prefix = String(r.companyPrefix || "").trim();
            const docType = String(r.docType || ORDER_DOC_TYPE_DEFAULT);
            const bizDate = normalizeBizDate(r.bizDate);
            const seq = Math.round(Number(r.seq) || 0);
            if (!prefix || seq <= 0)
                return;
            const c = findCounter(list, prefix, docType, bizDate);
            if (!c) {
                list.push({ company_prefix: prefix, doc_type: docType, biz_date: bizDate, next_seq: seq + 1, updatedAt: stamp() });
                fixed++;
            }
            else if (Math.round(Number(c.next_seq) || 1) <= seq) {
                c.next_seq = seq + 1;
                c.updatedAt = stamp();
                fixed++;
            }
        });
        if (fixed)
            saveOrderCounters(list);
        return fixed;
    });
}
/** 迁移/合并导入前的单号冲突检测：与主机现有单号、导入批次内部重复都算冲突 */
function detectOrderConflicts(incoming) {
    const existing = new Map();
    loadOrders().forEach(o => {
        const r = asRecord(o);
        const no = String(r.orderNo || "").trim();
        if (no)
            existing.set(no, String(r.id || ""));
    });
    const seen = new Set();
    const out = [];
    incoming.forEach((raw, i) => {
        const no = String(asRecord(raw).orderNo || "").trim();
        if (!no)
            return;
        if (existing.has(no))
            out.push({ index: i, orderNo: no, reason: "主机已存在相同单号", existingId: existing.get(no) });
        else if (seen.has(no))
            out.push({ index: i, orderNo: no, reason: "导入批次内单号重复" });
        else
            seen.add(no);
    });
    return out;
}
const weatherCache = new Map();
const geoCache = new Map();
let cnGeoCacheRaw = null;
function loadCnGeoJson() {
    if (cnGeoCacheRaw)
        return cnGeoCacheRaw;
    try {
        cnGeoCacheRaw = JSON.parse(fs.readFileSync(path.join(ROOT, "geo-cn.json"), "utf8"));
    }
    catch (e) {
        cnGeoCacheRaw = {};
    }
    return cnGeoCacheRaw;
}
function nmcInfoToWmo(info) {
    const s = String(info || "");
    if (/雷/.test(s))
        return 95;
    if (/雪|冰雹/.test(s))
        return 73;
    if (/雨/.test(s))
        return /大|暴/.test(s) ? 65 : 61;
    if (/沙|尘/.test(s))
        return 45;
    if (/雾|霾/.test(s))
        return 45;
    if (/阴/.test(s))
        return 3;
    if (/多云/.test(s))
        return 2;
    if (/晴/.test(s))
        return 0;
    return 2;
}
async function fetchNmcChinaWeather(province, city, district) {
    const clean = (s) => String(s || "").replace(/(省|市|自治区|特别行政区|壮族|回族|维吾尔|区|县|盟|自治州)$/g, "").trim();
    let provs = geoCache.get("nmc:provs");
    if (!provs || (Date.now() - provs.ts) > 24 * 60 * 60 * 1000) {
        const arr = await fetchJsonHttps("https://www.nmc.cn/rest/province/all", 5000);
        if (Array.isArray(arr) && arr.length) {
            provs = { ts: Date.now(), data: arr };
            geoCache.set("nmc:provs", provs);
        }
    }
    if (!provs || !provs.data)
        return null;
    const pClean = clean(province || city);
    const provObj = provs.data.find((p) => p.name === province || (pClean && clean(p.name) === pClean) || (pClean && p.name.indexOf(pClean) >= 0));
    if (!provObj)
        return null;
    const stKey = "nmc:st:" + provObj.code;
    let stations = geoCache.get(stKey);
    if (!stations || (Date.now() - stations.ts) > 24 * 60 * 60 * 1000) {
        const arr = await fetchJsonHttps("https://www.nmc.cn/rest/province/" + encodeURIComponent(provObj.code), 5000);
        if (Array.isArray(arr) && arr.length) {
            stations = { ts: Date.now(), data: arr };
            geoCache.set(stKey, stations);
        }
    }
    if (!stations || !stations.data)
        return null;
    const targets = [district, city, province].map(clean).filter(Boolean);
    let st = null;
    for (let i = 0; i < targets.length && !st; i++) {
        const t = targets[i];
        st = stations.data.find((x) => clean(x.city) === t || x.city === t);
    }
    for (let i = 0; i < targets.length && !st; i++) {
        const t = targets[i];
        st = stations.data.find((x) => x.city && (x.city.indexOf(t) >= 0 || t.indexOf(clean(x.city)) >= 0));
    }
    if (!st)
        st = stations.data[0];
    if (!st || !st.code)
        return null;
    const res = await fetchJsonHttps("https://www.nmc.cn/rest/weather?stationid=" + encodeURIComponent(st.code), 5500);
    const d = res && res.data;
    if (!d || !d.real)
        return null;
    const rw = d.real.weather || {};
    const rwind = d.real.wind || {};
    const pred0 = (d.predict && Array.isArray(d.predict.detail) && d.predict.detail[0]) || null;
    const hr = new Date().getHours();
    const isDay = hr >= 6 && hr < 19;
    const predPart = pred0 ? (isDay ? pred0.day : pred0.night) : null;
    const predAlt = pred0 ? (isDay ? pred0.night : pred0.day) : null;
    const validStr = (v) => (v !== undefined && v !== null && String(v).trim() !== "" && String(v) !== "-" && String(v) !== "9999");
    let infoText = validStr(rw.info) ? String(rw.info) : (predPart && predPart.weather && validStr(predPart.weather.info) ? String(predPart.weather.info) : (predAlt && predAlt.weather && validStr(predAlt.weather.info) ? String(predAlt.weather.info) : "多云"));
    const tempVal = Number.isFinite(Number(rw.temperature)) && Number(rw.temperature) < 900 ? Math.round(Number(rw.temperature)) : null;
    const temps = [];
    if (pred0 && pred0.day && pred0.day.weather && validStr(pred0.day.weather.temperature) && Number.isFinite(Number(pred0.day.weather.temperature)))
        temps.push(Math.round(Number(pred0.day.weather.temperature)));
    if (pred0 && pred0.night && pred0.night.weather && validStr(pred0.night.weather.temperature) && Number.isFinite(Number(pred0.night.weather.temperature)))
        temps.push(Math.round(Number(pred0.night.weather.temperature)));
    const minTemp = temps.length ? Math.min.apply(null, temps) : tempVal;
    const maxTemp = temps.length ? Math.max.apply(null, temps) : tempVal;
    const wDir = validStr(rwind.direct) ? String(rwind.direct) : (predPart && predPart.wind && validStr(predPart.wind.direct) ? String(predPart.wind.direct) : "");
    const wPow = validStr(rwind.power) ? String(rwind.power) : (predPart && predPart.wind && validStr(predPart.wind.power) ? String(predPart.wind.power) : "");
    const windText = [wDir, wPow].filter(Boolean).join(" ").trim();
    const displayName = [city && city !== "市辖区" ? city : province, district].filter((v, i, a) => v && a.indexOf(v) === i).join("") || st.city;
    return {
        ok: true,
        source: "nmc",
        city: displayName,
        lat: null,
        lon: null,
        temp: tempVal,
        minTemp,
        maxTemp,
        code: nmcInfoToWmo(infoText),
        descText: infoText,
        windText,
        windSpeed: Number(rwind.speed) || 0,
        windDir: Number(rwind.degree) || 0,
        isDay,
        updatedAt: d.real.publish_time || stamp()
    };
}
function fetchJsonHttps(targetUrl, timeoutMs) {
    return new Promise((resolve, reject) => {
        let settled = false;
        const done = (err, val) => { if (!settled) {
            settled = true;
            err ? reject(err) : resolve(val);
        } };
        const req = https.get(targetUrl, {
            headers: { "User-Agent": "EMP/1.0 (+https://github.com/enterprise-product-manager)" }
        }, (res) => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                res.resume();
                return fetchJsonHttps(String(res.headers.location), timeoutMs).then(v => done(null, v), e => done(e));
            }
            if (res.statusCode < 200 || res.statusCode >= 300) {
                res.resume();
                return done(new Error("HTTP " + res.statusCode));
            }
            const chunks = [];
            res.on("data", c => chunks.push(c));
            res.on("end", () => {
                try {
                    done(null, JSON.parse(Buffer.concat(chunks).toString("utf8")));
                }
                catch (e) {
                    done(e);
                }
            });
        });
        req.on("error", done);
        req.setTimeout(timeoutMs || 5500, () => { req.destroy(new Error("timeout")); });
    });
}
async function fetchOpenMeteoPoint(lat, lon) {
    const wx = await fetchJsonHttps("https://api.open-meteo.com/v1/forecast?latitude=" + encodeURIComponent(lat) +
        "&longitude=" + encodeURIComponent(lon) +
        "&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day" +
        "&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1", 5000);
    return wx || null;
}
async function resolveWeatherInfo(opts) {
    let city = String((opts && opts.city) || "").trim();
    const province = String((opts && opts.province) || "").trim();
    const district = String((opts && opts.district) || "").trim();
    const country = String((opts && opts.country) || "").trim().toUpperCase();
    const force = !!(opts && opts.force);
    let lat = Number(opts && opts.lat);
    let lon = Number(opts && opts.lon);
    const hasCoords = Number.isFinite(lat) && Number.isFinite(lon);
    if (!hasCoords && !city && !province && !district) {
        city = "北京市";
        lat = 39.9042;
        lon = 116.4074;
    }
    const cacheKey = hasCoords
        ? (lat.toFixed(2) + "," + lon.toFixed(2) + "|" + province + "|" + city + "|" + district)
        : ("city:" + country + ":" + province + ":" + city + ":" + district);
    const cached = !force ? weatherCache.get(cacheKey) : null;
    if (cached && (Date.now() - cached.ts) < 3 * 60 * 1000)
        return cached.data;
    try {
        /* 中国大陆地区：并行获取中国气象局 (nmc.cn) 实况与 Open-Meteo 15 分钟实况，互补校验 */
        const isChina = country === "CN" || (!country && /[\u4e00-\u9fa5]/.test(province + city + district));
        if (isChina && (province || city || district)) {
            try {
                const geoQuery = [district, city !== "市辖区" ? city : "", province].filter(Boolean)[0] || "";
                const omPromise = (async () => {
                    try {
                        let gLat = lat, gLon = lon;
                        if (!Number.isFinite(gLat) || !Number.isFinite(gLon)) {
                            const qList = [geoQuery, city !== "市辖区" ? city : "", province].map(s => String(s || "").replace(/(省|市|自治区|特别行政区|区|县)$/g, "").trim()).filter(Boolean);
                            for (let i = 0; i < qList.length; i++) {
                                const g = await fetchJsonHttps("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(qList[i]) + "&count=1&language=zh&format=json&countryCode=CN", 4000);
                                if (g && Array.isArray(g.results) && g.results[0]) {
                                    gLat = Number(g.results[0].latitude);
                                    gLon = Number(g.results[0].longitude);
                                    break;
                                }
                            }
                        }
                        if (Number.isFinite(gLat) && Number.isFinite(gLon))
                            return await fetchOpenMeteoPoint(gLat, gLon);
                    }
                    catch (e) { }
                    return null;
                })();
                const [nmcData, omData] = await Promise.all([
                    fetchNmcChinaWeather(province, city, district).catch(() => null),
                    omPromise
                ]);
                if (nmcData && nmcData.ok) {
                    if (omData && omData.current) {
                        const omCur = omData.current;
                        if (Number.isFinite(Number(omCur.temperature_2m))) {
                            nmcData.temp = Math.round(Number(omCur.temperature_2m));
                        }
                        if (Number.isFinite(Number(omCur.weather_code))) {
                            nmcData.code = Number(omCur.weather_code);
                            nmcData.isDay = omCur.is_day !== 0;
                            if (!nmcData.descText || nmcData.descText === "-")
                                delete nmcData.descText;
                            const wmoMap = { 0: nmcData.isDay ? "晴天" : "晴夜", 1: "晴间多云", 2: "多云", 3: "阴天", 45: "大雾", 48: "冻雾", 51: "小毛毛雨", 53: "毛毛雨", 55: "浓毛毛雨", 61: "小雨", 63: "中雨", 65: "大雨", 71: "小雪", 73: "中雪", 75: "大雪", 80: "阵雨", 81: "强阵雨", 95: "雷阵雨" };
                            nmcData.descText = wmoMap[nmcData.code] || nmcData.descText || "多云";
                        }
                        if (omCur.time)
                            nmcData.updatedAt = String(omCur.time).replace("T", " ");
                    }
                    weatherCache.set(cacheKey, { ts: Date.now(), data: nmcData });
                    return nmcData;
                }
            }
            catch (e) { }
        }
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            const baseQuery = district || city || province;
            const candidates = [baseQuery, city, province].filter(Boolean);
            const stripped = baseQuery.replace(/(省|市|自治区|特别行政区|区|县)$/g, "").trim();
            if (stripped && candidates.indexOf(stripped) < 0)
                candidates.push(stripped);
            const strippedCity = city.replace(/(省|市|自治区|特别行政区|区|县)$/g, "").trim();
            if (strippedCity && candidates.indexOf(strippedCity) < 0)
                candidates.push(strippedCity);
            let geoHit = null;
            const ccParam = /^[A-Z]{2}$/.test(country) ? ("&countryCode=" + encodeURIComponent(country)) : "";
            for (let i = 0; i < candidates.length; i++) {
                const g = await fetchJsonHttps("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(candidates[i]) + "&count=1&language=zh&format=json" + ccParam, 5000);
                if (g && Array.isArray(g.results) && g.results[0]) {
                    geoHit = g.results[0];
                    break;
                }
            }
            if (!geoHit && ccParam) {
                for (let i = 0; i < candidates.length; i++) {
                    const g = await fetchJsonHttps("https://geocoding-api.open-meteo.com/v1/search?name=" + encodeURIComponent(candidates[i]) + "&count=1&language=zh&format=json", 5000);
                    if (g && Array.isArray(g.results) && g.results[0]) {
                        geoHit = g.results[0];
                        break;
                    }
                }
            }
            if (!geoHit) {
                return { ok: false, notFound: true, city, error: "未找到该地址的天气坐标，请尝试输入城市名（如 义乌、杭州、北京）" };
            }
            lat = Number(geoHit.latitude);
            lon = Number(geoHit.longitude);
            if (!city)
                city = geoHit.name || "当前城市";
        }
        else if (!city) {
            try {
                const rev = await fetchJsonHttps("https://nominatim.openstreetmap.org/reverse?format=json&lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lon) + "&zoom=10&accept-language=zh-CN", 4500);
                const addr = (rev && rev.address) || {};
                const c1 = addr.city || addr.town || addr.county || addr.state || "";
                const c2 = addr.suburb || addr.district || addr.city_district || "";
                city = (c1 && c2 && c1 !== c2) ? (c1 + c2) : (c1 || c2 || "当前位置");
                if (String(addr.country_code || "").toLowerCase() === "cn") {
                    const nmcGps = await fetchNmcChinaWeather(addr.state || c1, addr.city || c1, c2 || addr.county || "");
                    if (nmcGps && nmcGps.ok) {
                        nmcGps.city = city;
                        nmcGps.lat = lat;
                        nmcGps.lon = lon;
                        weatherCache.set(cacheKey, { ts: Date.now(), data: nmcGps });
                        return nmcGps;
                    }
                }
            }
            catch (e) {
                city = "当前位置";
            }
        }
        const wx = await fetchJsonHttps("https://api.open-meteo.com/v1/forecast?latitude=" + encodeURIComponent(lat) +
            "&longitude=" + encodeURIComponent(lon) +
            "&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day" +
            "&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1", 5500);
        const cur = (wx && wx.current) || {};
        const daily = (wx && wx.daily) || {};
        const data = {
            ok: true,
            city,
            lat,
            lon,
            temp: Number.isFinite(Number(cur.temperature_2m)) ? Math.round(Number(cur.temperature_2m)) : null,
            minTemp: Array.isArray(daily.temperature_2m_min) && Number.isFinite(Number(daily.temperature_2m_min[0])) ? Math.round(Number(daily.temperature_2m_min[0])) : null,
            maxTemp: Array.isArray(daily.temperature_2m_max) && Number.isFinite(Number(daily.temperature_2m_max[0])) ? Math.round(Number(daily.temperature_2m_max[0])) : null,
            code: Number(cur.weather_code) || 0,
            windSpeed: Number(cur.wind_speed_10m) || 0,
            windDir: Number(cur.wind_direction_10m) || 0,
            isDay: cur.is_day !== 0,
            updatedAt: stamp()
        };
        weatherCache.set(cacheKey, { ts: Date.now(), data });
        return data;
    }
    catch (e) {
        return { ok: false, offline: true, city: city || "北京市", lat: Number.isFinite(lat) ? lat : null, lon: Number.isFinite(lon) ? lon : null, error: "暂无法连接在线天气服务" };
    }
}
function readJson(file, fallback) {
    try {
        return JSON.parse(fs.readFileSync(file, "utf8"));
    }
    catch (e) {
        return fallback;
    }
}
function writeJsonAtomic(file, obj) {
    const tmp = file + ".tmp-" + process.pid + "-" + Date.now();
    const payload = JSON.stringify(obj, null, 2);
    const fd = fs.openSync(tmp, "w");
    try {
        fs.writeSync(fd, payload, 0, "utf8");
        fs.fsyncSync(fd);
    }
    finally {
        fs.closeSync(fd);
    }
    fs.renameSync(tmp, file);
}
function ensureDailySnapshot() {
    try {
        const day = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
        const snapFile = path.join(BACKUP_DIR, "daily-" + day + ".zip");
        if (fs.existsSync(snapFile))
            return;
        const entries = [];
        ["project-id.txt", "products.json", "meta.json", "orders.json", "audit.json", "accounts.json", "cache.json", "api_keys.json"].forEach(fname => {
            const fp = path.join(DATA_DIR, fname);
            if (fs.existsSync(fp))
                entries.push({ name: "data/" + fname, data: fs.readFileSync(fp) });
        });
        if (fs.existsSync(UPLOADS_DIR)) {
            fs.readdirSync(UPLOADS_DIR).forEach(fname => {
                if (!/^[a-zA-Z0-9._-]+$/.test(fname))
                    return;
                const fp = path.join(UPLOADS_DIR, fname);
                if (fs.statSync(fp).isFile())
                    entries.push({ name: "data/uploads/" + fname, data: fs.readFileSync(fp) });
            });
        }
        if (!entries.length)
            return;
        const tmp = snapFile + ".tmp-" + process.pid;
        fs.writeFileSync(tmp, buildZipBuffer(entries));
        fs.renameSync(tmp, snapFile);
        const dailies = fs.readdirSync(BACKUP_DIR).filter(f => /^daily-\d{4}-\d{2}-\d{2}\.zip$/.test(f)).sort();
        while (dailies.length > 30)
            fs.unlinkSync(path.join(BACKUP_DIR, dailies.shift()));
    }
    catch (e) {
        console.warn("[" + stamp() + "] 每日自动快照失败：" + errMsg(e));
    }
}
function startDiscoveryResponder() {
    if (DISCOVERY_STARTED)
        return;
    if (process.env.DISABLE_DISCOVERY === "1" || HOST === "127.0.0.1" || HOST === "localhost")
        return;
    // 只有 API 就绪（数据库可用、迁移完成）后才允许宣告/应答，避免客户端连到半启动主机
    if (!HOST_READY) {
        console.log("[发现] 主机尚未就绪，暂不对外广播");
        return;
    }
    try {
        const sock = dgram.createSocket({ type: "udp4", reuseAddr: true });
        const activePrefix = "EMP_ACTIVE " + PROJECT_ID + " ";
        const announceActive = () => {
            if (!HOST_READY)
                return;
            try {
                sock.send(Buffer.from(activePrefix + ACTIVE_INSTANCE), DISCOVERY_PORT, "255.255.255.255", () => { });
            }
            catch (e) { }
        };
        sock.on("error", err => {
            console.warn("[" + stamp() + "] 局域网广播发现未启用：" + errMsg(err));
            try {
                sock.close();
            }
            catch (e) { }
        });
        sock.on("message", (msg, rinfo) => {
            const text = String(msg || "").trim();
            // 双活保护：同一项目编号的另一实例在线时，暂停写入，避免两个副本各自更新同一份 JSON
            if (text.startsWith(activePrefix) && text !== activePrefix + ACTIVE_INSTANCE) {
                if (Date.now() >= conflictUntil) {
                    console.warn("[" + stamp() + "] 检测到同一项目库的另一主机在运行，已暂停写入，请停止重复主机");
                }
                conflictUntil = Date.now() + 15000;
                announceActive();
                return;
            }
            if (text !== DISCOVERY_MAGIC)
                return;
            if (!HOST_READY)
                return; // 启动顺序第 5 步之前不回应发现请求
            const announce = {
                magic: "EMP_HOST_V1",
                instanceId: ACTIVE_INSTANCE,
                displayName: os.hostname(),
                protocolVersion: LAN_PROTOCOL_VERSION,
                port: PORT,
                hostname: os.hostname(),
                ips: getLanIps(),
                needsPairing: needsPairing(),
                capabilities: LAN_CAPABILITIES,
                healthStage: hostHealthStage(),
                tableId: TABLE_ID,
                projectId: PROJECT_ID,
                version: APP_VERSION
            };
            const reply = Buffer.from(JSON.stringify(announce));
            sock.send(reply, rinfo.port, rinfo.address, () => { });
        });
        sock.bind(DISCOVERY_PORT, () => {
            DISCOVERY_STARTED = true;
            try {
                sock.setBroadcast(true);
            }
            catch (e) { }
            announceActive();
            setInterval(announceActive, 5000).unref();
        });
        sock.unref();
    }
    catch (e) {
        console.warn("[" + stamp() + "] 局域网广播初始化跳过：" + errMsg(e));
    }
}
function writeTextAtomic(file, text) {
    const tmp = file + ".tmp-" + process.pid + "-" + Date.now();
    const fd = fs.openSync(tmp, "w");
    try {
        fs.writeSync(fd, text, 0, "utf8");
        fs.fsyncSync(fd);
    }
    finally {
        fs.closeSync(fd);
    }
    fs.renameSync(tmp, file);
}
function getHostKey() {
    try {
        if (fs.existsSync(HOST_KEY_FILE))
            return fs.readFileSync(HOST_KEY_FILE);
        const key = crypto.randomBytes(32);
        fs.writeFileSync(HOST_KEY_FILE, key, { mode: 0o600 });
        try {
            fs.chmodSync(HOST_KEY_FILE, 0o600);
        }
        catch (e) { }
        return key;
    }
    catch (e) {
        return null;
    }
}
function accountsSignature(raw) {
    const key = getHostKey();
    if (!key)
        return "";
    return crypto.createHmac("sha256", key).update(raw).digest("hex");
}
function loadAccounts() {
    let raw = "";
    try {
        raw = fs.readFileSync(ACCOUNTS_FILE, "utf8");
    }
    catch (e) {
        return [];
    }
    let arr;
    try {
        arr = JSON.parse(raw);
    }
    catch (e) {
        arr = null;
    }
    if (!Array.isArray(arr)) {
        accountsTampered = true;
        return [];
    }
    if (fs.existsSync(ACCOUNTS_SIG_FILE)) {
        let sig = "";
        try {
            sig = fs.readFileSync(ACCOUNTS_SIG_FILE, "utf8").trim();
        }
        catch (e) { }
        if (!sig || sig !== accountsSignature(raw)) {
            if (!accountsTampered) {
                accountsTampered = true;
                try {
                    appendAudit({ action: "security.accounts_tamper_detected" });
                }
                catch (e) { }
                console.error("[" + stamp() + "] [安全] 检测到账号文件被外部修改，已锁定账号接口：" + ACCOUNTS_FILE);
            }
        }
    }
    return arr;
}
function saveAccounts(arr) {
    const raw = JSON.stringify(arr, null, 2);
    writeJsonAtomic(ACCOUNTS_FILE, arr);
    writeTextAtomic(ACCOUNTS_SIG_FILE, accountsSignature(raw));
    broadcastChange("accounts");
}
function defaultHostState() {
    return {
        hostId: crypto.randomBytes(8).toString("hex"),
        paired: false,
        pairedAt: "",
        pairedAccount: "",
        pairCodeHash: "",
        pairCodeExp: 0,
        pairAttempts: 0,
        shareConfig: { mode: "local", hostUrl: "", hostName: "" }
    };
}
function saveHostState() {
    if (!hostState)
        return;
    writeJsonAtomic(HOST_STATE_FILE, hostState);
}
function newPairCode() {
    const code = String(crypto.randomInt(100000, 1000000));
    pairCodePlain = code;
    hostState.pairCodeHash = crypto.createHash("sha256").update(code).digest("hex");
    hostState.pairCodeExp = Date.now() + 15 * 60 * 1000;
    hostState.pairAttempts = 0;
    saveHostState();
    console.log("\n====================================================");
    console.log("  EMP 共享主机一次性配对码：" + code.slice(0, 3) + " " + code.slice(3));
    console.log("  有效期 15 分钟；仅在管理员绑定时使用一次即失效");
    console.log("====================================================\n");
}
function initHostState() {
    const keyExisted = fs.existsSync(HOST_KEY_FILE);
    getHostKey();
    const saved = readJson(HOST_STATE_FILE, null);
    hostState = saved && typeof saved === "object" ? Object.assign(defaultHostState(), saved) : defaultHostState();
    if (!hostState.shareConfig || typeof hostState.shareConfig !== "object") {
        hostState.shareConfig = { mode: "local", hostUrl: "", hostName: "" };
    }
    if (fs.existsSync(ACCOUNTS_FILE) && !fs.existsSync(ACCOUNTS_SIG_FILE) && !keyExisted) {
        try {
            writeTextAtomic(ACCOUNTS_SIG_FILE, accountsSignature(fs.readFileSync(ACCOUNTS_FILE, "utf8")));
        }
        catch (e) { }
    }
    if (!hostState.paired) {
        try {
            const accs = JSON.parse(fs.readFileSync(ACCOUNTS_FILE, "utf8"));
            if (Array.isArray(accs) && accs.some(a => normalizeRoleId(a.role) === "admin")) {
                hostState.paired = true;
                hostState.pairedAt = stamp();
                hostState.pairedAccount = String(accs.find(a => normalizeRoleId(a.role) === "admin").account || "");
                hostState.pairCodeHash = "";
                hostState.pairCodeExp = 0;
            }
        }
        catch (e) { }
    }
    if (!hostState.paired)
        newPairCode();
    else {
        pairCodePlain = "";
        saveHostState();
    }
}
function publicAccount(a) {
    return { account: a.account, name: a.name, no: a.no, phone: String(a.phone || "").trim(), role: a.role, avatar: String(a.avatar || "").trim() };
}
function findAccount(arr, identifier) {
    const k = String(identifier || "").trim().toLowerCase();
    if (!k)
        return null;
    return arr.find(a => [a.account, a.no].some(x => String(x || "").trim().toLowerCase() === k)) || null;
}
function stamp() {
    const d = new Date(Date.now() + 8 * 3600 * 1000);
    const p = (n) => (n < 10 ? "0" + n : "" + n);
    return d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(d.getUTCDate()) + " " +
        p(d.getUTCHours()) + ":" + p(d.getUTCMinutes());
}
function backupCache(tag) {
    const records = readJson(CACHE_FILE, []);
    if (!Array.isArray(records))
        return;
    const day = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
    const file = path.join(BACKUP_DIR, "products-" + day + "-" + tag + ".json");
    fs.writeFileSync(file, JSON.stringify({ tableId: TABLE_ID, backedUpAt: stamp(), records }, null, 2), "utf8");
    // 仅保留最近 60 个快照
    const files = fs.readdirSync(BACKUP_DIR).filter(f => f.startsWith("products-") && f.endsWith(".json")).sort();
    while (files.length > 60)
        fs.unlinkSync(path.join(BACKUP_DIR, files.shift()));
}
function loadApiKeys() {
    const arr = readJson(API_KEYS_FILE, []);
    return Array.isArray(arr) ? arr : [];
}
function saveApiKeys(arr) {
    writeJsonAtomic(API_KEYS_FILE, Array.isArray(arr) ? arr : []);
}
const apiKeyLastTouch = new Map();
function touchApiKeyUsage(keyId) {
    if (!keyId)
        return;
    const now = Date.now();
    const prev = apiKeyLastTouch.get(keyId) || 0;
    if (now - prev < 15000) {
        // 内存中防抖，避免高频读取反复刷盘
        return;
    }
    apiKeyLastTouch.set(keyId, now);
    try {
        const keys = loadApiKeys();
        const item = keys.find(k => k.id === keyId);
        if (item) {
            item.lastUsedAt = stamp();
            item.useCount = (Number(item.useCount) || 0) + 1;
            saveApiKeys(keys);
        }
    }
    catch (e) { }
}
function actorLabel(user) {
    if (!user)
        return "";
    const base = (user.name || user.account) + " (" + user.account + ")";
    return user._viaAi ? (base + " · AI[" + (user._aiLabel || "Agent") + "]") : base;
}
/* 会话令牌（内存态；服务重启后所有员工需重新登录）与长期 AI 接入密钥 */
const sessions = new Map();
function issueToken(user) {
    const token = crypto.randomBytes(24).toString("hex");
    sessions.set(token, { user: publicAccount(user), exp: Date.now() + TOKEN_TTL_MS });
    return token;
}
function extractAuthToken(req, urlObj) {
    const authHdr = String(req.headers.authorization || "");
    const m = /^Bearer\s+(\S+)$/i.exec(authHdr);
    if (m)
        return m[1];
    const xKey = String(req.headers["x-api-key"] || "").trim();
    if (xKey)
        return xKey;
    if (urlObj && urlObj.searchParams) {
        const qKey = String(urlObj.searchParams.get("apiKey") || urlObj.searchParams.get("token") || "").trim();
        if (qKey)
            return qKey;
    }
    return "";
}
function authFromReq(req, urlObj) {
    const tok = extractAuthToken(req, urlObj);
    if (!tok)
        return null;
    if (tok.startsWith("sk_emp_")) {
        const h = hashToken(tok);
        const keyRec = loadApiKeys().find(k => k.keyHash === h && k.enabled !== false);
        if (!keyRec)
            return null;
        const acc = loadAccounts().find(a => a.account === keyRec.account);
        if (!acc)
            return null;
        touchApiKeyUsage(keyRec.id);
        return Object.assign(publicAccount(acc), {
            _viaAi: true,
            _aiKeyId: keyRec.id,
            _aiLabel: keyRec.label || "AI助手"
        });
    }
    const s = sessions.get(tok);
    if (!s)
        return null;
    if (s.exp < Date.now()) {
        sessions.delete(tok);
        return null;
    }
    return s.user;
}
function hashToken(t) {
    return crypto.createHash("sha256").update(String(t || "")).digest("hex");
}
function loadRememberTokens() {
    const arr = readJson(TOKENS_FILE, []);
    return Array.isArray(arr) ? arr.filter(x => x && x.hash && x.account) : [];
}
function issueRememberToken(account) {
    const raw = crypto.randomBytes(32).toString("hex");
    const list = loadRememberTokens();
    list.push({ hash: hashToken(raw), account, createdAt: Date.now() });
    writeJsonAtomic(TOKENS_FILE, list.slice(-200));
    return raw;
}
function verifyRememberToken(raw) {
    if (!raw)
        return null;
    const h = hashToken(raw);
    return loadRememberTokens().find(x => x.hash === h) || null;
}
function revokeRememberToken(raw) {
    if (!raw)
        return;
    const h = hashToken(raw);
    writeJsonAtomic(TOKENS_FILE, loadRememberTokens().filter(x => x.hash !== h));
}
function revokeAccountTokens(account) {
    writeJsonAtomic(TOKENS_FILE, loadRememberTokens().filter(x => x.account !== account));
    for (const [tok, s] of sessions) {
        if (s && s.user && s.user.account === account)
            sessions.delete(tok);
    }
}
/* 产品数据本地 JSON 读写 */
async function readTable() {
    const arr = readJson(PRODUCTS_FILE, null);
    if (Array.isArray(arr))
        return arr;
    const cache = readJson(CACHE_FILE, []);
    return Array.isArray(cache) ? cache : [];
}
function writeTable(records) {
    const list = Array.isArray(records) ? records : [];
    writeJsonAtomic(PRODUCTS_FILE, list);
    writeJsonAtomic(CACHE_FILE, list);
    broadcastChange("products");
    return list;
}
function flatten(rec) {
    const out = {};
    TEXT_FIELDS.forEach(f => { out[f] = String(rec[f] == null ? "" : rec[f]).trim(); });
    IMAGE_FIELDS.forEach(f => { out[f] = String(rec[f] == null ? "" : rec[f]).trim(); });
    const rawPrice = rec["产品成本价"];
    out["产品成本价"] = (rawPrice === "" || rawPrice == null || !Number.isFinite(Number(rawPrice))) ? "" : Number(rawPrice);
    out["成本货币"] = String(rec["成本货币"] || "RMB").trim();
    out["更新时间"] = stamp();
    return out;
}
function validate(rec, allRecords, mode, origKey) {
    const errors = {};
    REQUIRED.forEach(f => {
        if (!String(rec[f] == null ? "" : rec[f]).trim())
            errors[f] = "请填写" + f;
    });
    if (rec["产品成本价"] !== "" && rec["产品成本价"] != null) {
        const n = Number(rec["产品成本价"]);
        if (!Number.isFinite(n) || n < 0)
            errors["产品成本价"] = "产品成本价必须为非负数字";
    }
    if (rec["成本货币"] && CURRENCIES.indexOf(rec["成本货币"]) < 0)
        errors["成本货币"] = "成本货币不在允许选项中";
    if (rec["产品货号"]) {
        const key = recordKeyOf(rec).toLowerCase();
        const orig = String(origKey || "").trim().toLowerCase();
        const dup = allRecords.some(r => {
            const rk = recordKeyOf(r).toLowerCase();
            if (mode === "edit" && orig && rk === orig)
                return false;
            return rk === key;
        });
        if (dup) {
            errors["SKU号"] = "货号「" + rec["产品货号"] + "」" + (rec["SKU号"] ? ("的 SKU「" + rec["SKU号"] + "」") : "") + "已存在，请填写不同 SKU 号区分";
        }
    }
    IMAGE_FIELDS.forEach(f => {
        const v = String(rec[f] || "").trim();
        if (!v)
            return;
        if (/^(?:\/|data\/)?uploads\/[a-zA-Z0-9._-]+$/i.test(v))
            return;
        if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,/i.test(v))
            return;
        try {
            const u = new URL(v);
            if (!/^https?:$/i.test(u.protocol))
                errors[f] = "图片格式无效";
        }
        catch (e) {
            errors[f] = "图片地址格式无效";
        }
    });
    if (Object.keys(errors).length) {
        throw httpErr(400, Object.values(errors).join("；"), errors);
    }
}
function send(res, status, body, headers) {
    const data = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body);
    res.writeHead(status, Object.assign({
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type,Authorization,X-API-Key,Mcp-Session-Id,Accept",
        "Access-Control-Expose-Headers": "Mcp-Session-Id",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff"
    }, headers || {}));
    res.end(data);
}
function readBody(req) {
    return new Promise((resolve, reject) => {
        let size = 0;
        const chunks = [];
        req.on("data", (c) => {
            size += c.length;
            if (size > 14 * 1024 * 1024) {
                reject(new Error("请求体过大"));
                req.destroy();
            }
            else
                chunks.push(c);
        });
        req.on("end", () => {
            if (!chunks.length)
                return resolve({});
            try {
                resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
            }
            catch (e) {
                reject(new Error("请求体不是合法 JSON"));
            }
        });
        req.on("error", reject);
    });
}
function detectImageExt(buf, contentType, urlStr) {
    if (buf && buf.length >= 12) {
        if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47)
            return ".png";
        if (buf[0] === 0xFF && buf[1] === 0xD8 && buf[2] === 0xFF)
            return ".jpg";
        if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46)
            return ".gif";
        if (buf.slice(0, 4).toString("ascii") === "RIFF" && buf.slice(8, 12).toString("ascii") === "WEBP")
            return ".webp";
    }
    const ct = String(contentType || "").split(";")[0].trim().toLowerCase();
    if (MIME_TO_EXT[ct])
        return MIME_TO_EXT[ct];
    try {
        const ext = path.extname(new URL(urlStr).pathname).toLowerCase();
        if (UPLOAD_MIMES[ext])
            return ext;
    }
    catch (e) { }
    return "";
}
function downloadImageToUploads(rawUrl, hops) {
    const depth = hops || 0;
    return new Promise((resolve, reject) => {
        if (depth > 5)
            return reject(new Error("图片链接重定向次数过多"));
        let parsed;
        try {
            parsed = new URL(String(rawUrl || "").trim());
        }
        catch (e) {
            return reject(new Error("图片链接格式无效"));
        }
        if (!/^https?:$/i.test(parsed.protocol))
            return reject(new Error("仅支持 http/https 图片链接"));
        const client = parsed.protocol === "https:" ? https : http;
        const req = client.get(parsed.href, {
            timeout: 12000,
            headers: { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X) ProductDB/1.0", "Accept": "image/*,*/*;q=0.8" }
        }, res => {
            if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                res.resume();
                const nextUrl = new URL(res.headers.location, parsed.href).href;
                return downloadImageToUploads(nextUrl, depth + 1).then(resolve, reject);
            }
            if (res.statusCode !== 200) {
                res.resume();
                return reject(new Error("图片链接下载失败（HTTP " + res.statusCode + "）"));
            }
            const chunks = [];
            let total = 0;
            res.on("data", c => {
                total += c.length;
                if (total > 10 * 1024 * 1024) {
                    req.destroy(new Error("图片大小超过 10 MB 限制"));
                    return;
                }
                chunks.push(c);
            });
            res.on("end", () => {
                const buf = Buffer.concat(chunks);
                const ext = detectImageExt(buf, res.headers["content-type"], parsed.href);
                if (!ext)
                    return reject(new Error("链接内容不是有效的 PNG/JPG/WebP/GIF 图片"));
                const fname = "img-" + Date.now() + "-" + crypto.randomBytes(4).toString("hex") + ext;
                fs.writeFileSync(path.join(UPLOADS_DIR, fname), buf);
                resolve("data/uploads/" + fname);
            });
        });
        req.on("timeout", () => req.destroy(new Error("图片链接下载超时")));
        req.on("error", reject);
    });
}
async function localizeRecordImages(rec) {
    for (const f of IMAGE_FIELDS) {
        const v = String(rec[f] || "").trim();
        if (/^https?:\/\//i.test(v)) {
            rec[f] = await downloadImageToUploads(v);
        }
    }
}
/* 共享业务操作（REST API 与外部 AI Agent / MCP 共用同一套权限、校验与审计逻辑） */
function httpErr(status, msg, errors) {
    const e = Object.assign(new Error(msg), { status });
    if (errors)
        e.errors = errors;
    return e;
}
function enrichProductView(rec, meta, allRecords) {
    const m = meta || loadMeta();
    const key = recordKeyOf(rec);
    const baseCode = String(rec["产品货号"] || "").trim();
    let ext = m.productExt[key] || null;
    if (!ext && key !== baseCode && m.productExt[baseCode]) {
        const sameBaseCnt = Array.isArray(allRecords)
            ? allRecords.filter(x => String((x && x["产品货号"]) || "").trim() === baseCode).length
            : 2;
        if (sameBaseCnt <= 1)
            ext = m.productExt[baseCode];
    }
    ext = ext || {};
    const cat = (m.categories || []).find((c) => c.id === ext.categoryId);
    const sup = (m.suppliers || []).find((s) => s.id === ext.supplierId);
    const shelf = (m.shelves || []).find((s) => s.id === ext.shelfId);
    const tagNames = (Array.isArray(ext.tagIds) ? ext.tagIds : [])
        .map((id) => (m.tags || []).find((t) => t.id === id))
        .filter(Boolean)
        .map((t) => t.name);
    return Object.assign({}, rec, {
        _key: key,
        _category: cat ? cat.name : "",
        _categoryId: ext.categoryId || "",
        _supplier: sup ? sup.name : "",
        _supplierId: ext.supplierId || "",
        _shelf: shelf ? String(shelf.name || "") : "",
        _shelfCode: shelf ? String(shelf.code || "") : "",
        _shelfId: ext.shelfId || "",
        _tags: tagNames,
        _stock: Number(ext.stock) || 0,
        _safetyStock: ext.safetyStock !== undefined ? Number(ext.safetyStock) : 10
    });
}
function applyProductExtMeta(extKey, body) {
    if (!body || typeof body !== "object")
        return false;
    const hasAny = ["categoryId", "categoryName", "supplierId", "supplierName", "shelfId", "shelfCode", "tagIds", "stock", "safetyStock"]
        .some(k => body[k] !== undefined);
    if (!hasAny)
        return false;
    const meta = loadMeta();
    const cur = Object.assign({ categoryId: "", tagIds: [], supplierId: "", shelfId: "", stock: 0, safetyStock: 10 }, meta.productExt[extKey] || {});
    if (body.shelfId !== undefined)
        cur.shelfId = String(body.shelfId || "");
    else if (body.shelfCode) {
        const sh = meta.shelves.find(x => String(x.code || "").toLowerCase() === String(body.shelfCode).trim().toLowerCase());
        if (sh)
            cur.shelfId = String(sh.id);
    }
    if (body.categoryId !== undefined)
        cur.categoryId = String(body.categoryId || "");
    else if (body.categoryName) {
        const c = meta.categories.find(x => x.name === String(body.categoryName).trim());
        if (c)
            cur.categoryId = c.id;
    }
    if (body.supplierId !== undefined)
        cur.supplierId = String(body.supplierId || "");
    else if (body.supplierName) {
        const s = meta.suppliers.find(x => x.name === String(body.supplierName).trim());
        if (s)
            cur.supplierId = s.id;
    }
    if (Array.isArray(body.tagIds))
        cur.tagIds = body.tagIds.map(String);
    if (body.stock !== undefined && Number.isFinite(Number(body.stock)) && Number(body.stock) >= 0) {
        cur.stock = Math.round(Number(body.stock));
    }
    if (body.safetyStock !== undefined && Number.isFinite(Number(body.safetyStock)) && Number(body.safetyStock) >= 0) {
        cur.safetyStock = Math.round(Number(body.safetyStock));
    }
    meta.productExt[extKey] = cur;
    saveMeta(meta);
    return true;
}
async function doCreateProduct(user, body) {
    if (!hasPerm(user, "prod:create"))
        throw httpErr(403, "当前岗位无权新增产品");
    const records = await readTable();
    const rec = flatten(body || {});
    rec["录入账号"] = user.account;
    await localizeRecordImages(rec);
    validate(rec, records, "add");
    rec._recordId = "rec_" + Date.now() + "_" + crypto.randomBytes(3).toString("hex");
    records.push(rec);
    writeTable(records);
    backupCache("add");
    const key = recordKeyOf(rec);
    applyProductExtMeta(key, body);
    if (user._viaAi) {
        appendAudit({
            category: "product",
            type: "新增产品",
            code: key,
            name: rec["产品中文名称"] || rec["产品货号"],
            change: "新增产品" + (rec["SKU号"] ? "（SKU: " + rec["SKU号"] + "）" : ""),
            detail: "通过 AI Agent 自动录入",
            operator: actorLabel(user)
        });
    }
    return rec;
}
async function doUpdateProduct(user, rawKey, body, partial) {
    if (!hasPerm(user, "prod:edit"))
        throw httpErr(403, "当前岗位无权修改产品");
    const records = await readTable();
    const target = findRecordByKey(records, rawKey);
    if (!target)
        throw httpErr(404, "未找到产品记录「" + rawKey + "」");
    const mergedInput = partial ? Object.assign({}, target, body || {}) : (body || {});
    const rec = flatten(mergedInput);
    rec["录入账号"] = user.account;
    await localizeRecordImages(rec);
    validate(rec, records, "edit", recordKeyOf(target));
    Object.assign(target, rec);
    writeTable(records);
    backupCache("edit");
    const key = recordKeyOf(target);
    applyProductExtMeta(key, body);
    if (user._viaAi) {
        appendAudit({
            category: "product",
            type: "修改产品",
            code: key,
            name: target["产品中文名称"] || target["产品货号"],
            change: "更新产品资料",
            detail: "通过 AI Agent 修改",
            operator: actorLabel(user)
        });
    }
    return target;
}
async function doDeleteProduct(user, rawKey) {
    if (!hasPerm(user, "prod:delete"))
        throw httpErr(403, "当前岗位无权删除产品");
    const records = await readTable();
    const target = findRecordByKey(records, rawKey);
    if (!target)
        throw httpErr(404, "未找到产品记录「" + rawKey + "」");
    const key = recordKeyOf(target);
    writeTable(records.filter(r => r !== target));
    backupCache("delete");
    if (user._viaAi) {
        appendAudit({
            category: "product",
            type: "删除产品",
            code: key,
            name: target["产品中文名称"] || target["产品货号"],
            change: "删除产品记录",
            detail: "通过 AI Agent 删除",
            operator: actorLabel(user)
        });
    }
    return { ok: true, deletedKey: key };
}
async function doBatchImportProducts(user, incoming, duplicatePolicy) {
    if (!hasPerm(user, "prod:create"))
        throw httpErr(403, "当前岗位无权批量导入产品");
    const list = Array.isArray(incoming) ? incoming : [];
    const policy = duplicatePolicy === "overwrite" ? "overwrite" : "skip";
    if (!list.length)
        throw httpErr(400, "没有可导入的产品数据");
    if (list.length > 500)
        throw httpErr(400, "单次最多导入 500 条记录");
    const records = await readTable();
    const byKey = new Map();
    records.forEach(r => {
        const k = recordKeyOf(r).toLowerCase();
        if (k)
            byKey.set(k, r);
    });
    let created = 0, updated = 0, skipped = 0;
    const failed = [];
    for (let i = 0; i < list.length; i++) {
        const raw = list[i] || {};
        const rec = flatten(raw);
        rec["录入账号"] = user.account;
        const code = rec["产品货号"];
        const key = recordKeyOf(rec).toLowerCase();
        const existing = key ? byKey.get(key) : null;
        if (existing && policy === "skip") {
            skipped++;
            continue;
        }
        try {
            await localizeRecordImages(rec);
            if (existing) {
                if (!hasPerm(user, "prod:edit"))
                    throw new Error("当前岗位无权覆盖修改已有产品");
                validate(rec, records, "edit", recordKeyOf(existing));
                Object.assign(existing, rec);
                applyProductExtMeta(recordKeyOf(existing), raw);
                updated++;
            }
            else {
                validate(rec, records, "add");
                const createdRec = Object.assign({ _recordId: "rec_" + Date.now() + "_" + crypto.randomBytes(3).toString("hex") }, rec);
                records.push(createdRec);
                byKey.set(key, createdRec);
                applyProductExtMeta(recordKeyOf(createdRec), raw);
                created++;
            }
        }
        catch (e) {
            failed.push({ row: i + 1, code: code || ("第 " + (i + 1) + " 行"), error: errMsg(e) || "导入失败" });
        }
    }
    if (created > 0 || updated > 0) {
        writeTable(records);
        backupCache("import");
        if (user._viaAi) {
            appendAudit({
                category: "product",
                type: "批量导入",
                code: "BATCH",
                name: "批量导入 " + list.length + " 条",
                change: "新增 " + created + " · 更新 " + updated + " · 跳过 " + skipped,
                detail: "通过 AI Agent 批量导入",
                operator: actorLabel(user)
            });
        }
    }
    return { created, updated, skipped, failed, source: "局域网共享数据库" };
}
function doAdjustInventory(user, body) {
    const code = String((body && body.code) || "").trim();
    const action = String((body && body.action) || "set");
    const needPerm = action === "in" ? "inv:in" : (action === "out" ? "inv:out" : "inv:adjust");
    if (!hasPerm(user, needPerm))
        throw httpErr(403, "当前岗位无权执行此库存操作");
    const qty = Number(body && body.qty);
    if (!code || !Number.isFinite(qty) || qty < 0)
        throw httpErr(400, "请输入有效的数量（非负数字）");
    const meta = loadMeta();
    const prev = Object.assign({ categoryId: "", tagIds: [], shelfId: "", stock: 0, safetyStock: 10 }, meta.productExt[code] || {});
    const oldStock = Number(prev.stock) || 0;
    let nextStock = oldStock;
    let typeLabel = "盘点";
    if (action === "in") {
        nextStock = oldStock + qty;
        typeLabel = "入库";
    }
    else if (action === "out") {
        nextStock = Math.max(0, oldStock - qty);
        typeLabel = "出库";
    }
    else {
        nextStock = qty;
        typeLabel = "盘点";
    }
    prev.stock = Math.round(nextStock);
    if (body.safetyStock !== undefined && body.safetyStock !== "" && Number.isFinite(Number(body.safetyStock)) && Number(body.safetyStock) >= 0) {
        prev.safetyStock = Math.round(Number(body.safetyStock));
    }
    meta.productExt[code] = prev;
    saveMeta(meta);
    const diff = prev.stock - oldStock;
    const log = appendAudit({
        category: "inventory",
        type: typeLabel,
        code,
        name: String(body.name || code),
        change: (diff >= 0 ? "+" : "") + diff + " → 结余 " + prev.stock,
        detail: String(body.reason || (action === "in" ? "采购/补货入库" : action === "out" ? "销售/领用出库" : "库存盘点校准")),
        operator: actorLabel(user)
    });
    return { ext: prev, meta, log };
}
/** 建单：最终单号只由共享主机分配，取号与建单在同一串行临界区内原子提交 */
async function doCreateOrder(user, body) {
    if (!hasPerm(user, "po:manage"))
        throw httpErr(403, "当前岗位无权新建订货单");
    return withOrderTx(() => {
        const prefix = loadOrderPrefix();
        const docType = ORDER_DOC_TYPE_DEFAULT;
        const bizDate = normalizeBizDate(asRecord(body).orderDate);
        const orders = loadOrders();
        const counters = loadOrderCounters();
        const counterSnapshot = JSON.parse(JSON.stringify(counters));
        /* UPSERT ... RETURNING 等价：拿到本桶当日序号并占住下一个号 */
        let seq = upsertCounterReturning(counters, prefix, docType, bizDate);
        let orderNo = buildOrderNo(prefix, docType, bizDate, seq);
        /* 兼容历史/导入单号：撞号时继续推进计数，绝不覆盖已有订单 */
        while (orders.some(o => String(asRecord(o).orderNo || "").trim() === orderNo)) {
            seq = upsertCounterReturning(counters, prefix, docType, bizDate, seq + 1);
            orderNo = buildOrderNo(prefix, docType, bizDate, seq);
        }
        const order = Object.assign({
            status: "draft",
            createdAt: stamp(),
            updatedAt: stamp(),
            maker: user.name || user.account,
            makerPhone: String(user.phone || "").trim(),
            createdBy: user.account
        }, body || {}, {
            id: "po_" + Date.now() + "_" + crypto.randomBytes(3).toString("hex"),
            orderNo,
            companyPrefix: prefix,
            docType,
            doc_type: docType,
            bizDate,
            seq,
            allocatedBy: PROJECT_ID || ACTIVE_INSTANCE
        });
        orders.unshift(order);
        /* 同一事务：先写计数表再写订单；建单失败则把计数表回滚到快照 */
        saveOrderCounters(counters);
        try {
            saveOrders(orders);
        }
        catch (e) {
            saveOrderCounters(counterSnapshot);
            throw e;
        }
        try {
            appendAudit({
                category: "product",
                type: "订货单",
                code: orderNo,
                name: order.supplierName || "未指定供应商",
                change: "新建订货单（" + (Array.isArray(order.items) ? order.items.length : 0) + " 款）",
                detail: "状态：" + (order.status === "ordered" ? "已下单" : "草稿") + " · 单号由共享主机分配 " + (PROJECT_ID || ACTIVE_INSTANCE),
                operator: actorLabel(user)
            });
        }
        catch (e) { /* 审计写入失败不影响已提交的订单 */ }
        return { order, orders };
    });
}
/** 不占号的单号预览，供前端新建弹窗显示 */
function previewOrderNo(orderDate) {
    const prefix = loadOrderPrefix();
    const docType = ORDER_DOC_TYPE_DEFAULT;
    const bizDate = normalizeBizDate(orderDate);
    const c = findCounter(loadOrderCounters(), prefix, docType, bizDate);
    const seq = c ? Math.max(1, Math.round(Number(c.next_seq) || 1)) : 1;
    return {
        prefix, docType, bizDate, seq,
        orderNo: buildOrderNo(prefix, docType, bizDate, seq),
        format: "{公司前缀}" + (docType ? "-{单据类型}" : "") + "-{业务日期}-{当日序列}",
        suggestion: ORDER_PREFIX_SUGGESTION,
        hostId: PROJECT_ID || ACTIVE_INSTANCE
    };
}
function doCreateSupplier(user, body) {
    if (!hasPerm(user, "tax:manage"))
        throw httpErr(403, "当前岗位无权新增供应商");
    const name = String((body && body.name) || "").trim();
    if (!name)
        throw httpErr(400, "供应商名称必填");
    const meta = loadMeta();
    const dup = meta.suppliers.find(s => s.name === name);
    if (dup)
        throw httpErr(409, "供应商「" + name + "」已存在");
    const sup = {
        id: "sup_" + Date.now() + "_" + crypto.randomBytes(2).toString("hex"),
        name,
        contact: String(body.contact || "").trim(),
        phone: String(body.phone || "").trim(),
        address: String(body.address || "").trim(),
        terms: String(body.terms || "non_term").trim(),
        note: String(body.note || "").trim()
    };
    meta.suppliers.push(sup);
    saveMeta(meta);
    return sup;
}
/* OpenAPI 3.0 Schema（适配 扣子/Coze、Dify、千问办公、豆包等平台导入） */
function buildOpenApiDoc(baseUrl) {
    return {
        openapi: "3.0.3",
        info: {
            title: "EMP · Enterprise Product Manager API",
            version: APP_VERSION,
            description: "供外部 AI Agent / 工作流平台调用的企业产品数据库接口。权限实时跟随绑定员工岗位，所有变更均写入审计日志。"
        },
        servers: [{ url: baseUrl }],
        components: {
            securitySchemes: {
                BearerAuth: { type: "http", scheme: "bearer", description: "管理员在「设置 → AI Agent 接入」中签发的 sk_emp_... 密钥" }
            }
        },
        security: [{ BearerAuth: new Array() }],
        paths: {
            "/api/products": {
                get: { operationId: "listProducts", summary: "查询全部产品列表", responses: { "200": { description: "产品记录数组" } } },
                post: {
                    operationId: "createProduct",
                    summary: "新增产品（远程图片链接自动本地持久化）",
                    requestBody: {
                        required: true,
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    required: ["产品货号", "产品中文名称", "产品规格", "成本货币", "成本单位"],
                                    properties: {
                                        "产品货号": { type: "string" },
                                        "SKU号": { type: "string" },
                                        "产品中文名称": { type: "string" },
                                        "产品规格": { type: "string" },
                                        "产品成本价": { type: "number" },
                                        "成本货币": { type: "string", enum: CURRENCIES },
                                        "成本单位": { type: "string" },
                                        "小包装": { type: "string" },
                                        "装箱规格": { type: "string" },
                                        "负责人": { type: "string" },
                                        "备注": { type: "string" },
                                        "产品主图": { type: "string" },
                                        "产品SKU图": { type: "string" },
                                        "categoryName": { type: "string" },
                                        "supplierName": { type: "string" },
                                        "stock": { type: "integer" }
                                    }
                                }
                            }
                        }
                    },
                    responses: { "200": { description: "创建成功" } }
                }
            },
            "/api/products/batch-import": {
                post: { operationId: "batchImportProducts", summary: "批量导入产品（最多500条）", responses: { "200": { description: "导入结果" } } }
            },
            "/api/products/{key}": {
                put: {
                    operationId: "updateProduct",
                    summary: "修改产品（key 为 货号 或 货号::SKU号）",
                    parameters: [{ name: "key", in: "path", required: true, schema: { type: "string" } }],
                    responses: { "200": { description: "修改成功" } }
                },
                delete: {
                    operationId: "deleteProduct",
                    summary: "删除产品",
                    parameters: [{ name: "key", in: "path", required: true, schema: { type: "string" } }],
                    responses: { "200": { description: "删除成功" } }
                }
            },
            "/api/inventory/adjust": {
                post: { operationId: "adjustInventory", summary: "入库/出库/盘点调整库存", responses: { "200": { description: "调整结果" } } }
            },
            "/api/meta": {
                get: { operationId: "getMeta", summary: "查询分类、标签、供应商与扩展库存", responses: { "200": { description: "元数据" } } }
            },
            "/api/orders": {
                get: { operationId: "listOrders", summary: "查询采购订货单", responses: { "200": { description: "订货单列表" } } },
                post: { operationId: "createOrder", summary: "新建采购订货单", responses: { "200": { description: "创建成功" } } }
            }
        }
    };
}
function buildAiSkillMarkdown(baseUrl) {
    return [
        "# EMP · Enterprise Product Manager · AI Agent 协作技能指南",
        "",
        "你正在协助企业员工管理「EMP · Enterprise Product Manager」（服务器地址：`" + baseUrl + "`）。",
        "所有请求必须携带管理员分配给该员工的专属密钥：`Authorization: Bearer <API_KEY>`（权限实时跟随该员工岗位）。",
        "",
        "## 一、推荐接入方式（MCP 协议）",
        "- **适用工具**：Antigravity、WorkBuddy、AccioWork、TRAE、Codex、Claude Desktop / Claude Code、Cursor、Cline、腾讯 CodeBuddy、Gemini CLI、Windsurf",
        "- **MCP 地址**：`" + baseUrl + "/mcp`",
        "- 可用工具：`search_products`、`get_product`、`list_taxonomy_and_suppliers`、`create_product`、`batch_import_products`、`update_product`、`delete_product`、`adjust_inventory`、`create_supplier`、`list_orders`、`create_purchase_order`、`list_audit_logs`。",
        "",
        "## 二、HTTP REST 接口规范（适用于自定义脚本 / 扣子 / 千问 / 豆包）",
        "- OpenAPI Schema 地址：`" + baseUrl + "/api/openapi.json`",
        "- 必填字段校验（新增/导入产品时必须包含以下 5 项）：",
        "  1. `产品货号`（同一货号下多规格通过 `SKU号` 区分，联合键为 `货号::SKU号`）",
        "  2. `产品中文名称`",
        "  3. `产品规格`",
        "  4. `成本货币`（仅限：`RMB`、`USD`、`EUR`、`GBP`、`JPY`）",
        "  5. `成本单位`（如：`个`、`套`、`箱`、`米`）",
        "- 可选字段：`SKU号`、`产品成本价`（非负数字）、`小包装`、`装箱规格`、`负责人`、`备注`、`产品主图`（传 `http/https` 图片链接时服务端会自动下载保存到本地 `data/uploads/`）、`产品SKU图`、`categoryName`、`supplierName`、`stock`、`safetyStock`。",
        "",
        "## 三、防错建议",
        "1. 帮员工批量录入前，建议先调用 `list_taxonomy_and_suppliers` 查看已有分类与供应商名称，尽量复用已有名称。",
        "2. 涉及库存增加/减少请使用 `adjust_inventory`（`action` 为 `in`/`out`/`set`），切勿手动覆盖盘点历史。",
        "3. 若接口返回 HTTP 403，说明该员工岗位无此权限，请如实告知员工联系管理员。",
        "",
        "## 四、防园区断电换 IP（本地自动寻址桥接器）",
        "- 若公司共享主机每天断电导致局域网 IP 变化，可下载 `" + baseUrl + "/api/ai/bridge.js` 作为本地 `stdio` MCP 桥接器，自动通过 UDP " + DISCOVERY_PORT + " 搜索新主机 IP。",
        ""
    ].join("\n");
}
/* 零依赖本地 MCP 自动寻址桥接脚本（stdio <-> HTTP /mcp，主电脑断电换 IP 自动重连） */
function buildMcpBridgeScript(opts) {
    const defaultHint = JSON.stringify(String((opts && opts.hintUrl) || ""));
    const defaultKey = JSON.stringify(String((opts && opts.apiKey) || ""));
    const dPort = Number(DISCOVERY_PORT) || 41234;
    return `#!/usr/bin/env node
/**
 * EMP · Enterprise Product Manager 本地 MCP 自动寻址桥接器
 * 作用：让 Antigravity / Claude / Cursor / Cline / CodeBuddy / Gemini CLI / Windsurf / TRAE / WorkBuddy / Codex / AccioWork 通过 stdio 接入，
 *       当公司共享主机因断电重启换了局域网 IP 时，自动通过 UDP ${dPort} 重新发现主机，无需修改 AI 配置。
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const https = require("https");
const dgram = require("dgram");
const readline = require("readline");

const CACHE_FILE = path.join(os.homedir(), ".emp-mcp-host.json");
const DISCOVERY_PORT = Number(process.env.EMP_DISCOVERY_PORT) || ${dPort};
const DISCOVERY_MAGIC = "EMP_DISCOVER_V1";
const HINT_URL = ${defaultHint};
const DEFAULT_KEY = ${defaultKey};

function getArg(name) {
  const pref = "--" + name + "=";
  const hit = process.argv.find(a => a.startsWith(pref));
  return hit ? hit.slice(pref.length).trim() : "";
}
const API_KEY = (getArg("key") || process.env.EMP_API_KEY || DEFAULT_KEY).trim();
const EXPLICIT_HOST = (getArg("host") || process.env.EMP_HOST_URL || "").trim().replace(/\\/+$/, "");

function readCachedUrl() {
  try {
    const j = JSON.parse(fs.readFileSync(CACHE_FILE, "utf8"));
    return String(j && j.url || "").trim().replace(/\\/+$/, "");
  } catch (e) { return ""; }
}
function saveCachedUrl(u) {
  try { fs.writeFileSync(CACHE_FILE, JSON.stringify({ url: u, updatedAt: new Date().toISOString() }, null, 2)); } catch (e) {}
}

function checkHealth(baseUrl, timeoutMs) {
  return new Promise(resolve => {
    if (!baseUrl) return resolve(false);
    let parsed;
    try { parsed = new URL(baseUrl + "/api/health"); } catch (e) { return resolve(false); }
    const cli = parsed.protocol === "https:" ? https : http;
    const req = cli.get(parsed.href, { timeout: timeoutMs || 1100 }, res => {
      let raw = "";
      res.on("data", c => { raw += c; });
      res.on("end", () => {
        if (res.statusCode !== 200) return resolve(false);
        try {
          const j = JSON.parse(raw);
          resolve(!!(j && j.ok && j.tableId === "emp"));
        } catch (e) { resolve(true); }
      });
    });
    req.on("error", () => resolve(false));
    req.on("timeout", () => { req.destroy(); resolve(false); });
  });
}

function getBroadcastTargets() {
  const targets = new Set(["255.255.255.255"]);
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(name => {
    (nets[name] || []).forEach(n => {
      if (n.family !== "IPv4" || n.internal || !n.netmask) return;
      const ipP = n.address.split(".").map(Number);
      const mkP = n.netmask.split(".").map(Number);
      if (ipP.length === 4 && mkP.length === 4) {
        targets.add(ipP.map((p, i) => (p | (~mkP[i] & 255))).join("."));
      }
    });
  });
  return Array.from(targets);
}

function discoverHostUrl(timeoutMs) {
  return new Promise(resolve => {
    let sock, done = false;
    try { sock = dgram.createSocket("udp4"); } catch (e) { return resolve(""); }
    const finish = url => {
      if (done) return;
      done = true;
      try { sock.close(); } catch (e) {}
      resolve(url || "");
    };
    sock.on("error", () => finish(""));
    sock.on("message", (msg, rinfo) => {
      try {
        const d = JSON.parse(String(msg || ""));
        if (d && d.magic === "EMP_HOST_V1") {
          const ip = rinfo.address || (Array.isArray(d.ips) && d.ips[0]) || "";
          if (ip) return finish("http://" + ip + ":" + (Number(d.port) || 8080));
        }
      } catch (e) {}
    });
    sock.bind(0, () => {
      try {
        sock.setBroadcast(true);
        const buf = Buffer.from(DISCOVERY_MAGIC);
        const targets = getBroadcastTargets();
        const sendBurst = () => targets.forEach(t => { try { sock.send(buf, DISCOVERY_PORT, t); } catch (e) {} });
        sendBurst();
        setTimeout(sendBurst, 350);
      } catch (e) {}
    });
    setTimeout(() => finish(""), timeoutMs || 1800);
  });
}

async function scanSubnetFallback(portNum) {
  const prefixes = new Set();
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(name => {
    (nets[name] || []).forEach(n => {
      if (n.family === "IPv4" && !n.internal) {
        const m = /^(\d+\.\d+\.\d+)\.\d+$/.exec(n.address);
        if (m) prefixes.add(m[1] + ".");
      }
    });
  });
  const p = Number(portNum) || 8080;
  if (await checkHealth("http://127.0.0.1:" + p, 350)) return "http://127.0.0.1:" + p;
  for (const pref of prefixes) {
    let found = "";
    for (let start = 1; start <= 254 && !found; start += 64) {
      const end = Math.min(254, start + 63);
      const tasks = [];
      for (let i = start; i <= end; i++) {
        const u = "http://" + pref + i + ":" + p;
        tasks.push(checkHealth(u, 450).then(ok => { if (ok && !found) found = u; }));
      }
      await Promise.all(tasks);
    }
    if (found) return found;
  }
  return "";
}

let activeBase = "";
let mcpSessionId = "";

async function resolveActiveBase(forceDiscover) {
  if (!forceDiscover && activeBase && await checkHealth(activeBase, 800)) return activeBase;
  const candidates = [];
  if (!forceDiscover) {
    if (EXPLICIT_HOST) candidates.push(EXPLICIT_HOST);
    const cached = readCachedUrl();
    if (cached && !candidates.includes(cached)) candidates.push(cached);
    const hint = HINT_URL.replace(/\\/+$/, "");
    if (hint && !candidates.includes(hint)) candidates.push(hint);
  }
  if (candidates.length) {
    const checks = await Promise.all(candidates.map(c => checkHealth(c, 850).then(ok => (ok ? c : ""))));
    const healthy = checks.find(Boolean);
    if (healthy) {
      activeBase = healthy;
      saveCachedUrl(healthy);
      return healthy;
    }
  }
  let found = await discoverHostUrl(1500);
  if (!found) {
    const portMatch = /:(\d+)$/.exec(EXPLICIT_HOST || readCachedUrl() || HINT_URL || "");
    found = await scanSubnetFallback(portMatch ? Number(portMatch[1]) : 8080);
  }
  if (found) {
    activeBase = found;
    saveCachedUrl(found);
    return found;
  }
  throw new Error("未找到局域网内的EMP主机，请确认主机电脑已开机并启动EMP 产品库服务");
}

function postMcp(baseUrl, payloadStr) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(baseUrl + "/mcp");
    const cli = parsed.protocol === "https:" ? https : http;
    const headers = {
      "Content-Type": "application/json",
      "Content-Length": Buffer.byteLength(payloadStr, "utf8")
    };
    if (API_KEY) headers["Authorization"] = "Bearer " + API_KEY;
    if (mcpSessionId) headers["Mcp-Session-Id"] = mcpSessionId;
    const req = cli.request(parsed, { method: "POST", headers, timeout: 25000 }, res => {
      if (res.headers["mcp-session-id"]) mcpSessionId = String(res.headers["mcp-session-id"]);
      const chunks: Buffer[] = [];
      res.on("data", c => chunks.push(c));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8").trim();
        resolve({ status: res.statusCode || 200, text });
      });
    });
    req.on("timeout", () => req.destroy(Object.assign(new Error("请求主机超时"), { code: "ETIMEDOUT" })));
    req.on("error", reject);
    req.write(payloadStr);
    req.end();
  });
}

async function handleLine(line) {
  const trimmed = String(line || "").trim();
  if (!trimmed) return;
  let reqObj = null;
  try { reqObj = JSON.parse(trimmed); } catch (e) { return; }
  try {
    let base = await resolveActiveBase(false);
    let resp;
    try {
      resp = await postMcp(base, trimmed);
    } catch (netErr) {
      base = await resolveActiveBase(true);
      resp = await postMcp(base, trimmed);
    }
    if (resp.status === 202 || !resp.text) return;
    if (resp.status >= 400) {
      const errMsg = "EMP服务返回 HTTP " + resp.status + ": " + resp.text;
      if (reqObj && reqObj.id !== undefined && reqObj.id !== null) {
        process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: reqObj.id, error: { code: -32001, message: errMsg } }) + "\\n");
      }
      return;
    }
    process.stdout.write(resp.text + "\\n");
  } catch (err) {
    if (reqObj && reqObj.id !== undefined && reqObj.id !== null) {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: reqObj.id, error: { code: -32000, message: errMsg(err) || "桥接连接失败" } }) + "\\n");
    } else {
      process.stderr.write("[emp-mcp-bridge] " + (errMsg(err) || err) + "\\n");
    }
  }
}

let queue = Promise.resolve();
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", line => { queue = queue.then(() => handleLine(line)); });
rl.on("close", () => { queue.finally(() => process.exit(0)); });
`;
}
/* 标准 MCP (Model Context Protocol) JSON-RPC 2.0 工具注册与分发 */
const MCP_TOOLS = [
    {
        name: "search_products",
        requiredPerm: "prod:view",
        description: "搜索和筛选产品数据库，返回产品基本资料、分类、供应商、当前库存与安全库存。",
        inputSchema: {
            type: "object",
            properties: {
                keyword: { type: "string", description: "按货号、SKU号、中文名称、规格或备注模糊匹配" },
                category: { type: "string", description: "按分类名称筛选" },
                supplier: { type: "string", description: "按供应商名称筛选" },
                stockStatus: { type: "string", enum: ["all", "low", "out"], description: "库存状态筛选：all=全部, low=低库存预警, out=缺货" },
                limit: { type: "integer", description: "返回条数上限（默认 30，最大 100）" }
            }
        }
    },
    {
        name: "get_product",
        requiredPerm: "prod:view",
        description: "按产品货号或「货号::SKU号」精确查询单款产品详情及当前库存。",
        inputSchema: {
            type: "object",
            required: ["key"],
            properties: {
                key: { type: "string", description: "产品货号，或 货号::SKU号（例如 OP-SAMPLE-001 或 OP-SAMPLE-001::WHT）" }
            }
        }
    },
    {
        name: "list_taxonomy_and_suppliers",
        requiredPerm: "prod:view",
        description: "查询系统中已有的产品分类、标签、供应商列表以及支持的成本货币选项。",
        inputSchema: { type: "object", properties: {} }
    },
    {
        name: "create_product",
        requiredPerm: "prod:create",
        description: "向产品数据库新增一条产品记录。支持传入远程图片链接（自动落盘到本地），并可同时设置分类、供应商与初始库存。",
        inputSchema: {
            type: "object",
            required: ["产品货号", "产品中文名称", "产品规格", "成本货币", "成本单位"],
            properties: {
                "产品货号": { type: "string", description: "产品主货号（必填）" },
                "SKU号": { type: "string", description: "多SKU区分编码，同货号不同SKU时填写" },
                "产品中文名称": { type: "string", description: "产品中文名称（必填）" },
                "产品规格": { type: "string", description: "尺寸/材质/颜色等规格（必填）" },
                "产品成本价": { type: "number", description: "采购成本单价（非负数字）" },
                "成本货币": { type: "string", enum: CURRENCIES, description: "RMB/USD/EUR/GBP/JPY（必填）" },
                "成本单位": { type: "string", description: "计量单位，如 个/套/箱（必填）" },
                "小包装": { type: "string" },
                "装箱规格": { type: "string" },
                "负责人": { type: "string" },
                "备注": { type: "string" },
                "产品主图": { type: "string", description: "图片 http/https 链接（服务端会自动下载保存到本地）" },
                "产品SKU图": { type: "string", description: "SKU图 http/https 链接" },
                categoryName: { type: "string", description: "分类名称（需与现有分类匹配）" },
                supplierName: { type: "string", description: "供应商名称（需与现有供应商匹配）" },
                stock: { type: "integer", description: "初始库存数量" },
                safetyStock: { type: "integer", description: "安全库存预警值（默认10）" }
            }
        }
    },
    {
        name: "batch_import_products",
        requiredPerm: "prod:create",
        description: "批量导入多款产品（单次最多 500 条），可选择跳过或覆盖已存在的同货号/SKU记录。",
        inputSchema: {
            type: "object",
            required: ["records"],
            properties: {
                records: { type: "array", description: "产品对象数组，字段同 create_product", items: { type: "object" } },
                duplicatePolicy: { type: "string", enum: ["skip", "overwrite"], description: "重复货号/SKU 处理策略：skip=跳过（默认）, overwrite=覆盖" }
            }
        }
    },
    {
        name: "update_product",
        requiredPerm: "prod:edit",
        description: "更新已有产品的资料（支持仅传入需要修改的字段，未传字段保持原值）。",
        inputSchema: {
            type: "object",
            required: ["key"],
            properties: {
                key: { type: "string", description: "原产品货号或 货号::SKU号" },
                updates: { type: "object", description: "要修改的字段键值对，如 {\"产品成本价\": 12.5, \"备注\": \"已调价\", \"categoryName\": \"微缩家具\"}" }
            }
        }
    },
    {
        name: "delete_product",
        requiredPerm: "prod:delete",
        description: "从产品数据库中删除指定产品记录。",
        inputSchema: {
            type: "object",
            required: ["key"],
            properties: {
                key: { type: "string", description: "产品货号或 货号::SKU号" }
            }
        }
    },
    {
        name: "adjust_inventory",
        requiredPerm: "inv:any",
        description: "对产品执行入库（in）、出库（out）或盘点设值（set），自动生成库存流水。",
        inputSchema: {
            type: "object",
            required: ["code", "action", "qty"],
            properties: {
                code: { type: "string", description: "产品标识（货号 或 货号::SKU号）" },
                action: { type: "string", enum: ["in", "out", "set"], description: "in=增加入库, out=扣减出库, set=直接盘点设为该数量" },
                qty: { type: "integer", description: "数量（非负整数）" },
                safetyStock: { type: "integer", description: "可选：顺便调整安全库存阈值" },
                reason: { type: "string", description: "出入库或盘点原因说明" }
            }
        }
    },
    {
        name: "create_supplier",
        requiredPerm: "tax:manage",
        description: "新增供应商信息。",
        inputSchema: {
            type: "object",
            required: ["name"],
            properties: {
                name: { type: "string", description: "供应商全称（必填）" },
                contact: { type: "string", description: "联系人" },
                phone: { type: "string", description: "联系电话" },
                address: { type: "string", description: "地址" },
                terms: { type: "string", enum: ["non_term", "monthly", "quarterly", "half_year", "yearly"], description: "结算账期类型" },
                note: { type: "string", description: "备注" }
            }
        }
    },
    {
        name: "list_orders",
        requiredPerm: "prod:view",
        description: "查询采购订货单列表。",
        inputSchema: {
            type: "object",
            properties: {
                status: { type: "string", enum: ["all", "draft", "ordered", "received"], description: "按状态筛选" },
                limit: { type: "integer", description: "返回条数上限（默认 20）" }
            }
        }
    },
    {
        name: "create_purchase_order",
        requiredPerm: "po:manage",
        description: "新建采购订货单（草稿或已下单状态）。",
        inputSchema: {
            type: "object",
            required: ["supplierName", "items"],
            properties: {
                orderNo: { type: "string", description: "订单编号（可选）" },
                supplierName: { type: "string", description: "供应商名称" },
                status: { type: "string", enum: ["draft", "ordered"], description: "draft=草稿, ordered=已下单" },
                currency: { type: "string", enum: CURRENCIES },
                note: { type: "string" },
                items: {
                    type: "array",
                    description: "订货明细数组，每项包含 code, sku(可选), name, qty, price",
                    items: { type: "object" }
                }
            }
        }
    },
    {
        name: "list_audit_logs",
        requiredPerm: "prod:view",
        description: "查看最近的操作与库存变动审计日志。",
        inputSchema: {
            type: "object",
            properties: {
                limit: { type: "integer", description: "返回条数上限（默认 30）" }
            }
        }
    }
];
function userCanSeeMcpTool(user, tool) {
    if (!tool.requiredPerm)
        return true;
    if (tool.requiredPerm === "inv:any") {
        return hasPerm(user, "inv:in") || hasPerm(user, "inv:out") || hasPerm(user, "inv:adjust");
    }
    return hasPerm(user, tool.requiredPerm);
}
async function runMcpTool(user, name, args) {
    const a = args && typeof args === "object" ? args : {};
    if (name === "search_products") {
        if (!hasPerm(user, "prod:view"))
            throw httpErr(403, "当前岗位无权查看产品");
        const meta = loadMeta();
        const rawList = await readTable();
        const all = rawList.map(r => enrichProductView(r, meta, rawList));
        const kw = String(a.keyword || "").trim().toLowerCase();
        const cat = String(a.category || "").trim().toLowerCase();
        const sup = String(a.supplier || "").trim().toLowerCase();
        const st = String(a.stockStatus || "all");
        const lim = Math.min(100, Math.max(1, Number(a.limit) || 30));
        const filtered = all.filter(r => {
            if (kw) {
                const hay = [r["产品货号"], r["SKU号"], r["产品中文名称"], r["产品规格"], r["负责人"], r["备注"]].join(" ").toLowerCase();
                if (!hay.includes(kw))
                    return false;
            }
            if (cat && !String(r._category || "").toLowerCase().includes(cat))
                return false;
            if (sup && !String(r._supplier || "").toLowerCase().includes(sup))
                return false;
            if (st === "out" && r._stock > 0)
                return false;
            if (st === "low" && !(r._stock > 0 && r._stock <= r._safetyStock))
                return false;
            return true;
        });
        return { totalMatched: filtered.length, returned: Math.min(filtered.length, lim), products: filtered.slice(0, lim) };
    }
    if (name === "get_product") {
        if (!hasPerm(user, "prod:view"))
            throw httpErr(403, "当前岗位无权查看产品");
        const records = await readTable();
        const target = findRecordByKey(records, a.key);
        if (!target)
            throw httpErr(404, "未找到产品「" + (a.key || "") + "」");
        return { product: enrichProductView(target, loadMeta()) };
    }
    if (name === "list_taxonomy_and_suppliers") {
        if (!hasPerm(user, "prod:view"))
            throw httpErr(403, "当前岗位无权查看基础资料");
        const m = loadMeta();
        return { categories: m.categories, tags: m.tags, suppliers: m.suppliers, currencies: CURRENCIES };
    }
    if (name === "create_product") {
        const rec = await doCreateProduct(user, a);
        return { ok: true, key: recordKeyOf(rec), record: enrichProductView(rec, loadMeta()) };
    }
    if (name === "batch_import_products") {
        return await doBatchImportProducts(user, a.records, a.duplicatePolicy);
    }
    if (name === "update_product") {
        const rec = await doUpdateProduct(user, a.key, a.updates || a, true);
        return { ok: true, key: recordKeyOf(rec), record: enrichProductView(rec, loadMeta()) };
    }
    if (name === "delete_product") {
        return await doDeleteProduct(user, a.key);
    }
    if (name === "adjust_inventory") {
        const records = await readTable();
        const prod = findRecordByKey(records, a.code);
        const r = doAdjustInventory(user, Object.assign({}, a, {
            name: a.name || (prod ? prod["产品中文名称"] : a.code)
        }));
        return { ok: true, code: a.code, ext: r.ext, log: r.log };
    }
    if (name === "create_supplier") {
        return { ok: true, supplier: doCreateSupplier(user, a) };
    }
    if (name === "list_orders") {
        if (!hasPerm(user, "prod:view"))
            throw httpErr(403, "当前岗位无权查看订货单");
        let orders = loadOrders();
        if (a.status && a.status !== "all")
            orders = orders.filter(o => o.status === a.status);
        const lim = Math.min(100, Math.max(1, Number(a.limit) || 20));
        return { total: orders.length, orders: orders.slice(0, lim) };
    }
    if (name === "create_purchase_order") {
        const resObj = await doCreateOrder(user, a);
        return { ok: true, order: resObj.order };
    }
    if (name === "list_audit_logs") {
        if (!hasPerm(user, "prod:view"))
            throw httpErr(403, "当前岗位无权查看审计日志");
        const logs = loadAudit();
        const lim = Math.min(100, Math.max(1, Number(a.limit) || 30));
        return { total: logs.length, logs: logs.slice(0, lim) };
    }
    throw httpErr(404, "未知工具：" + name);
}
async function handleMcpRpcMessage(user, msg) {
    if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
        return { jsonrpc: "2.0", id: msg && msg.id !== undefined ? msg.id : null, error: { code: -32600, message: "Invalid JSON-RPC Request" } };
    }
    const hasId = msg.id !== undefined && msg.id !== null;
    if (msg.method === "notifications/initialized" || msg.method === "notifications/cancelled") {
        return null;
    }
    if (msg.method === "ping") {
        return hasId ? { jsonrpc: "2.0", id: msg.id, result: {} } : null;
    }
    if (msg.method === "initialize") {
        return {
            jsonrpc: "2.0",
            id: msg.id,
            result: {
                protocolVersion: "2025-03-26",
                capabilities: { tools: { listChanged: false } },
                serverInfo: { name: "emp-mcp", version: APP_VERSION },
                instructions: "当前接入身份：" + actorLabel(user) + "（岗位：" + getRoleObj(user.role).name + "）。新增或批量导入前建议先调用 list_taxonomy_and_suppliers 获取现有分类和供应商。"
            }
        };
    }
    if (msg.method === "tools/list") {
        const tools = MCP_TOOLS.filter(t => userCanSeeMcpTool(user, t)).map(t => ({
            name: t.name,
            description: t.description,
            inputSchema: t.inputSchema
        }));
        return { jsonrpc: "2.0", id: msg.id, result: { tools } };
    }
    if (msg.method === "tools/call") {
        const params = msg.params || {};
        try {
            const data = await runMcpTool(user, params.name, params.arguments);
            return {
                jsonrpc: "2.0",
                id: msg.id,
                result: { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], isError: false }
            };
        }
        catch (e) {
            return {
                jsonrpc: "2.0",
                id: msg.id,
                result: { content: [{ type: "text", text: errMsg(e) || "执行失败" }], isError: true }
            };
        }
    }
    if (!hasId)
        return null;
    return { jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: "Method not found: " + msg.method } };
}
const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://" + (req.headers.host || "localhost"));
    const pathname = decodeURIComponent(url.pathname);
    const method = req.method.toUpperCase();
    if (method === "OPTIONS") {
        res.writeHead(204, {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type,Authorization,X-API-Key,Mcp-Session-Id,Accept",
            "Access-Control-Expose-Headers": "Mcp-Session-Id"
        });
        return res.end();
    }
    const expectedProject = String(req.headers["x-project-id"] || url.searchParams.get("project") || "").trim();
    if (expectedProject && expectedProject !== PROJECT_ID) {
        return send(res, 409, { error: "项目编号不匹配，请重新连接正确的共享主机" });
    }
    if (conflictUntil > Date.now() && method !== "GET" && method !== "HEAD") {
        return send(res, 423, { error: "检测到同一项目库的另一主机在运行，已暂停写入，请停止重复主机" });
    }
    // 标准 MCP Streamable HTTP 服务端（/mcp）
    if (pathname === "/mcp") {
        const user = authFromReq(req, url);
        if (!user) {
            return send(res, 401, { error: "请携带有效的 AI 接入密钥（Authorization: Bearer sk_emp_...）" }, {
                "WWW-Authenticate": "Bearer"
            });
        }
        if (method === "DELETE")
            return send(res, 200, { ok: true });
        if (method === "GET") {
            const accept = String(req.headers.accept || "");
            if (accept.includes("text/event-stream")) {
                res.writeHead(200, {
                    "Content-Type": "text/event-stream; charset=utf-8",
                    "Cache-Control": "no-cache, no-transform",
                    "Connection": "keep-alive",
                    "Access-Control-Allow-Origin": "*",
                    "Access-Control-Expose-Headers": "Mcp-Session-Id"
                });
                res.write(": mcp stream ready\n\n");
                const hb = setInterval(() => { try {
                    res.write(": ping\n\n");
                }
                catch (e) { } }, 25000);
                req.on("close", () => clearInterval(hb));
                return;
            }
            return send(res, 405, { error: "请使用 POST /mcp 发送 JSON-RPC 请求" });
        }
        if (method !== "POST")
            return send(res, 405, { error: "不支持的方法" });
        try {
            const payload = await readBody(req);
            const extraHdrs = {};
            if (Array.isArray(payload)) {
                const out = [];
                for (const item of payload) {
                    const r = await handleMcpRpcMessage(user, item);
                    if (r)
                        out.push(r);
                    if (item && item.method === "initialize") {
                        extraHdrs["Mcp-Session-Id"] = req.headers["mcp-session-id"] || ("mcp_" + crypto.randomBytes(12).toString("hex"));
                    }
                }
                if (!out.length) {
                    res.writeHead(202, { "Access-Control-Allow-Origin": "*" });
                    return res.end();
                }
                return send(res, 200, out, extraHdrs);
            }
            const reply = await handleMcpRpcMessage(user, payload);
            if (payload && payload.method === "initialize") {
                extraHdrs["Mcp-Session-Id"] = req.headers["mcp-session-id"] || ("mcp_" + crypto.randomBytes(12).toString("hex"));
            }
            if (!reply) {
                res.writeHead(202, Object.assign({ "Access-Control-Allow-Origin": "*" }, extraHdrs));
                return res.end();
            }
            return send(res, 200, reply, extraHdrs);
        }
        catch (e) {
            return send(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: errMsg(e) || "JSON 解析失败" } });
        }
    }
    // 开源可商用字体（SIL OFL 1.1，仅允许白名单文件，防止路径穿越）
    if (pathname.startsWith("/fonts/")) {
        if (method !== "GET" && method !== "HEAD")
            return send(res, 405, { error: "不支持的方法" });
        const fname = pathname.slice("/fonts/".length);
        const allowed = ["NotoSansSC-subset.woff2", "NotoSerifSC-subset.woff2", "NotoSansMono-subset.woff2", "OFL.txt"];
        if (!allowed.includes(fname))
            return send(res, 404, { error: "字体文件不存在" });
        const fullPath = path.join(ROOT, "fonts", fname);
        if (!fs.existsSync(fullPath))
            return send(res, 404, { error: "字体文件不存在" });
        res.writeHead(200, {
            "Content-Type": fname.endsWith(".woff2") ? "font/woff2" : "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff"
        });
        return res.end(method === "HEAD" ? undefined : fs.readFileSync(fullPath));
    }
    // 本地离线扫码组件（ZXing UMD，MIT），不依赖外网 CDN
    if (pathname.startsWith("/assets/")) {
        if (method !== "GET" && method !== "HEAD")
            return send(res, 405, { error: "不支持的方法" });
        const fname = pathname.slice("/assets/".length);
        const allowed = ["zxing-browser.min.js", "ZXING-LICENSE.txt"];
        if (!allowed.includes(fname))
            return send(res, 404, { error: "资源不存在" });
        const fullPath = path.join(ROOT, "assets", fname);
        if (!fs.existsSync(fullPath))
            return send(res, 404, { error: "资源不存在" });
        res.writeHead(200, {
            "Content-Type": fname.endsWith(".js") ? "application/javascript; charset=utf-8" : "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff"
        });
        return res.end(method === "HEAD" ? undefined : fs.readFileSync(fullPath));
    }
    // 静态页面：仅允许 index.html，绝不暴露 data/ 与脚本文件
    if (pathname === "/" || pathname === "/index.html") {
        if (method !== "GET" && method !== "HEAD")
            return send(res, 405, { error: "不支持的方法" });
        try {
            const html = fs.readFileSync(INDEX_FILE);
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
            return res.end(method === "HEAD" ? undefined : html);
        }
        catch (e) {
            const msg = "<!DOCTYPE html><html lang=\"zh-CN\"><head><meta charset=\"UTF-8\"><title>EMP</title></head><body style=\"font-family:'Noto Sans SC','Source Han Sans SC',sans-serif;padding:40px;color:#1d1d1f\"><h2>前端页面文件缺失</h2><p>未找到 index.html（" + INDEX_FILE + "），请重新安装最新版本 EMP。</p></body></html>";
            res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
            return res.end(method === "HEAD" ? undefined : msg);
        }
    }
    const BRAND_FILES = {
        "/favicon.ico": "emp-logo-mark.png",
        "/emp-logo-mark.png": "emp-logo-mark.png",
        "/emp-logo-mark-dark.png": "emp-logo-mark-dark.png",
        "/emp-logo-light.png": "emp-logo-light.png",
        "/emp-logo-dark.png": "emp-logo-dark.png",
        "/emp-icon.png": "emp-icon.png"
    };
    if (BRAND_FILES[pathname]) {
        const icoPath = path.join(ROOT, BRAND_FILES[pathname]);
        if (fs.existsSync(icoPath)) {
            res.writeHead(200, { "Content-Type": "image/png", "Cache-Control": "public, max-age=86400" });
            return res.end(method === "HEAD" ? undefined : fs.readFileSync(icoPath));
        }
        res.writeHead(204);
        return res.end();
    }
    if (pathname === "/manifest.webmanifest") {
        const mfPath = path.join(ROOT, "manifest.webmanifest");
        if (fs.existsSync(mfPath)) {
            res.writeHead(200, { "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "no-cache" });
            return res.end(method === "HEAD" ? undefined : fs.readFileSync(mfPath));
        }
        return send(res, 404, { error: "manifest 不存在" });
    }
    // 已上传的本地产品图片静态服务（仅允许安全文件名与图片扩展名）
    if (pathname.startsWith("/uploads/") || pathname.startsWith("/data/uploads/")) {
        if (method !== "GET" && method !== "HEAD")
            return send(res, 405, { error: "不支持的方法" });
        const prefix = pathname.startsWith("/data/uploads/") ? "/data/uploads/" : "/uploads/";
        const fname = pathname.slice(prefix.length);
        const ext = path.extname(fname).toLowerCase();
        if (!/^[a-zA-Z0-9._-]+$/.test(fname) || !UPLOAD_MIMES[ext]) {
            return send(res, 404, { error: "图片不存在" });
        }
        const fullPath = path.join(UPLOADS_DIR, fname);
        if (!fs.existsSync(fullPath))
            return send(res, 404, { error: "图片不存在" });
        res.writeHead(200, {
            "Content-Type": UPLOAD_MIMES[ext],
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff"
        });
        return res.end(method === "HEAD" ? undefined : fs.readFileSync(fullPath));
    }
    if (!pathname.startsWith("/api/"))
        return send(res, 404, { error: "页面不存在" });
    try {
        if (accountsTampered && !["/api/health", "/api/host/status", "/api/host/pair-code"].includes(pathname)) {
            return send(res, 423, { error: "检测到账号文件被外部修改，已锁定数据访问，请从备份恢复" });
        }
        if (pathname === "/api/health" && method === "GET") {
            const cache = readJson(CACHE_FILE, []);
            const stage = hostHealthStage();
            // 客户端携带协议版本号；不兼容时明确返回分级，让旧客户端提示升级而不是崩溃
            const clientProto = Number(url.searchParams.get("protocolVersion") || LAN_PROTOCOL_VERSION);
            const compatible = clientProto === LAN_PROTOCOL_VERSION;
            const body = {
                // ok 只表示「服务与数据库就绪、协议兼容」；需要配对是可选增强，不影响服务可用性判定
                ok: HOST_READY && HOST_HEALTH_STAGE === "ready" && compatible,
                instanceId: ACTIVE_INSTANCE,
                displayName: os.hostname(),
                protocolVersion: LAN_PROTOCOL_VERSION,
                healthStage: compatible ? stage : "protocol_incompatible",
                needsPairing: needsPairing(),
                capabilities: LAN_CAPABILITIES,
                version: APP_VERSION, build: APP_BUILD, hostname: os.hostname(),
                port: PORT, tableId: TABLE_ID, projectId: PROJECT_ID,
                cachedRecords: cache.length, time: stamp()
            };
            return send(res, 200, body);
        }
        // 客户端安装包下载：仅从外置 client-packages 目录按白名单 id 提供，客户无需访问 GitHub
        if (pathname === "/api/client-packages" && method === "GET") {
            return send(res, 200, listClientPackages());
        }
        if (pathname === "/api/deploy-package" && (method === "GET" || method === "HEAD")) {
            const zip = buildDeployZip();
            res.writeHead(200, {
                "Content-Type": "application/zip",
                "Content-Length": zip.length,
                "Content-Disposition": "attachment; filename=\"EMP-Server-Deploy.zip\"",
                "Cache-Control": "no-store"
            });
            return res.end(method === "HEAD" ? undefined : zip);
        }
        if (pathname.startsWith("/api/client-packages/download/") && (method === "GET" || method === "HEAD")) {
            let id = "";
            try {
                id = decodeURIComponent(pathname.slice("/api/client-packages/download/".length));
            }
            catch (e) {
                return send(res, 400, { error: "安装包标识无效" });
            }
            const pkg = findClientPackage(id);
            if (!pkg)
                return send(res, 404, { error: "客户端安装包不存在" });
            const fullPath = path.join(getClientPackagesDir(), pkg.filename);
            if (!fs.existsSync(fullPath))
                return send(res, 404, { error: "客户端安装包不存在" });
            const stat = fs.statSync(fullPath);
            const safeName = path.basename(pkg.filename).replace(/[^\x20-\x7e]/g, "_").replace(/"/g, "");
            res.writeHead(200, {
                "Content-Type": pkg.mime || "application/octet-stream",
                "Content-Length": stat.size,
                "Content-Disposition": "attachment; filename=\"" + safeName + "\"",
                "Cache-Control": "no-store",
                "X-Content-Type-Options": "nosniff",
                "Access-Control-Allow-Origin": "*"
            });
            if (method === "HEAD")
                return res.end();
            return fs.createReadStream(fullPath).pipe(res);
        }
        if (pathname === "/api/auth/has-admin" && method === "GET") {
            const hasAdmin = loadAccounts().some(a => normalizeRoleId(a.role) === "admin");
            return send(res, 200, { hasAdmin });
        }
        // ===== 共享主机配对与管理员专属配置（跨平台：macOS / Windows / Linux 统一走 HTTP） =====
        const isLoopbackReq = () => {
            const ip = String(req.socket.remoteAddress || "");
            return ip === "127.0.0.1" || ip === "::1" || ip === "::ffff:127.0.0.1";
        };
        const lanUrl = () => {
            const ips = getLanIps().sort((a, b) => {
                const score = (x) => (/^192\.168\./.test(x) ? 0 : /^10\./.test(x) ? 1 : /^172\.(1[6-9]|2\d|3[01])\./.test(x) ? 2 : 3);
                return score(a) - score(b);
            });
            return ips.length ? ("http://" + ips[0] + ":" + PORT) : ("http://" + os.hostname() + ":" + PORT);
        };
        const requireAdmin = (reqObj, urlObj) => {
            const user = authFromReq(reqObj, urlObj || url);
            if (!user)
                return { error: { status: 401, message: "请先登录" } };
            if (normalizeRoleId(user.role) !== "admin")
                return { error: { status: 403, message: "仅管理员可配置共享数据位置" } };
            return { user };
        };
        if (pathname === "/api/host/status" && method === "GET") {
            return send(res, 200, {
                hostId: hostState.hostId,
                paired: !!hostState.paired,
                pairedAccount: hostState.pairedAccount || "",
                hostname: os.hostname(),
                version: APP_VERSION,
                instanceId: ACTIVE_INSTANCE,
                protocolVersion: LAN_PROTOCOL_VERSION,
                healthStage: hostHealthStage(),
                capabilities: LAN_CAPABILITIES,
                port: PORT,
                lanUrl: lanUrl(),
                dataDir: DATA_DIR,
                shareConfig: hostState.shareConfig
            });
        }
        if (pathname === "/api/host/pair-code" && method === "GET") {
            if (!isLoopbackReq())
                return send(res, 403, { error: "配对码仅允许在本机查看" });
            const code = (!hostState.paired && pairCodePlain) ? pairCodePlain : "";
            return send(res, 200, {
                paired: !!hostState.paired,
                code,
                expiresAt: code ? hostState.pairCodeExp : 0,
                hostId: hostState.hostId,
                lanUrl: lanUrl(),
                shareText: code ? ("员工连接地址：" + lanUrl() + "\n一次性加入码：" + code.slice(0, 3) + " " + code.slice(3)) : "",
                dataDir: DATA_DIR
            });
        }
        // 自己电脑当共享主机：仅本机一键开启，自动绑定已注册的唯一老板账号，无需配对码
        if (pathname === "/api/host/local-bind" && method === "POST") {
            if (!isLoopbackReq())
                return send(res, 403, { error: "仅允许在共享主机本机一键开启" });
            if (accountsTampered)
                return send(res, 423, { error: "检测到账号文件被外部修改，已锁定数据访问" });
            const accs = loadAccounts();
            const admin = accs.find(a => normalizeRoleId(a.role) === "admin");
            if (!admin)
                return send(res, 409, { error: "请先在本机注册老板管理员账号，再开启共享" });
            if (!hostState.paired) {
                hostState.paired = true;
                hostState.pairedAt = stamp();
                hostState.pairedAccount = admin.account;
                hostState.pairCodeHash = "";
                hostState.pairCodeExp = 0;
                pairCodePlain = "";
                saveHostState();
                appendAudit({ action: "host.local_bind", account: admin.account, hostId: hostState.hostId });
            }
            return send(res, 200, {
                ok: true,
                hostId: hostState.hostId,
                pairedAccount: hostState.pairedAccount || admin.account,
                lanUrl: lanUrl()
            });
        }
        if (pathname === "/api/host/pair-code/refresh" && method === "POST") {
            if (!isLoopbackReq())
                return send(res, 403, { error: "配对码仅允许在本机刷新" });
            if (hostState.paired)
                return send(res, 409, { error: "此主机已完成配对" });
            newPairCode();
            return send(res, 200, { code: pairCodePlain, expiresAt: hostState.pairCodeExp });
        }
        if (pathname === "/api/host/pair" && method === "POST") {
            if (hostState.paired)
                return send(res, 409, { error: "此主机已绑定管理员，不能重复配对" });
            const body = await readBody(req);
            const code = String(body.code || "").replace(/[\s-]/g, "");
            if (!hostState.pairCodeHash || hostState.pairCodeExp < Date.now()) {
                return send(res, 410, { error: "配对码已过期，请在本机共享主机窗口刷新后重试" });
            }
            const codeHash = crypto.createHash("sha256").update(code).digest("hex");
            if (codeHash !== hostState.pairCodeHash) {
                hostState.pairAttempts = (hostState.pairAttempts || 0) + 1;
                if (hostState.pairAttempts >= 5)
                    newPairCode();
                else
                    saveHostState();
                return send(res, 403, { error: "配对码不正确" });
            }
            const accs = loadAccounts();
            let admin = accs.find(a => normalizeRoleId(a.role) === "admin");
            if (!admin) {
                const account = String(body.account || "").trim();
                const password = String(body.password || "").trim();
                if (!account || password.length < 4)
                    return send(res, 400, { error: "请提供管理员登录账号与至少 4 位密码" });
                admin = {
                    account,
                    name: String(body.name || "").trim() || account,
                    no: String(body.no || "A001").trim() || "A001",
                    phone: String(body.phone || "").trim(),
                    password,
                    role: "admin"
                };
                accs.push(admin);
                saveAccounts(accs);
            }
            hostState.paired = true;
            hostState.pairedAt = stamp();
            hostState.pairedAccount = admin.account;
            hostState.pairCodeHash = "";
            hostState.pairCodeExp = 0;
            pairCodePlain = "";
            saveHostState();
            appendAudit({ action: "host.pair", account: admin.account, hostId: hostState.hostId });
            return send(res, 200, { ok: true, hostId: hostState.hostId, user: publicAccount(admin), token: issueToken(admin), rememberToken: issueRememberToken(admin.account) });
        }
        if (pathname === "/api/host/reset-admin-password" && method === "POST") {
            if (!isLoopbackReq())
                return send(res, 403, { error: "重置老板密码仅允许在共享主机本机操作" });
            if (!hostState.paired)
                return send(res, 409, { error: "此主机尚未绑定管理员，请先完成配对" });
            const body = await readBody(req);
            const newPassword = String(body.password || "").trim();
            if (newPassword.length < 4)
                return send(res, 400, { error: "新密码至少 4 位" });
            const accs = loadAccounts();
            const idx = accs.findIndex(a => normalizeRoleId(a.role) === "admin");
            if (idx < 0)
                return send(res, 409, { error: "未找到老板管理员账号，请从备份恢复" });
            accs[idx].password = newPassword;
            saveAccounts(accs);
            revokeAccountTokens(accs[idx].account);
            appendAudit({ action: "security.admin_password_reset", account: accs[idx].account, hostId: hostState.hostId });
            return send(res, 200, { ok: true, account: accs[idx].account });
        }
        if (pathname === "/api/admin/share-config" && (method === "GET" || method === "POST")) {
            const auth = requireAdmin(req, url);
            if (auth.error)
                return send(res, auth.error.status, { error: auth.error.message });
            if (method === "GET") {
                return send(res, 200, { shareConfig: hostState.shareConfig, paired: !!hostState.paired, hostId: hostState.hostId, hostname: os.hostname() });
            }
            const body = await readBody(req);
            const mode = body.mode === "remote" ? "remote" : "local";
            let hostUrl = "";
            const hostName = String(body.hostName || "").trim().slice(0, 120);
            if (mode === "remote") {
                hostUrl = String(body.hostUrl || "").trim().replace(/\/+$/, "");
                let u;
                try {
                    u = new URL(hostUrl);
                }
                catch (e) {
                    return send(res, 400, { error: "共享主机地址格式无效" });
                }
                if (!/^https?:$/i.test(u.protocol))
                    return send(res, 400, { error: "仅支持 http/https 地址" });
                hostUrl = u.origin + (u.pathname === "/" ? "" : u.pathname.replace(/\/+$/, ""));
            }
            hostState.shareConfig = { mode, hostUrl, hostName };
            saveHostState();
            appendAudit({ action: "admin.share_config", account: auth.user.account, mode, hostUrl });
            broadcastChange("meta");
            return send(res, 200, { ok: true, shareConfig: hostState.shareConfig });
        }
        if (pathname === "/api/host/share-config" && method === "GET") {
            return send(res, 200, { shareConfig: hostState.shareConfig, hostId: hostState.hostId, hostname: os.hostname() });
        }
        if (pathname === "/api/brand" && method === "GET") {
            const co = loadMeta().company || DEFAULT_COMPANY;
            return send(res, 200, {
                name: co.name || DEFAULT_COMPANY.name,
                enName: co.enName || "",
                logos: Array.isArray(co.logos) ? co.logos : []
            });
        }
        /* 首次引导（共享主机本机、一次性、仅回环）初始化公司订单前缀；留空则用建议值 */
        if (pathname === "/api/company/order-prefix/bootstrap" && method === "POST") {
            if (!isLoopbackReq())
                return send(res, 403, { error: "仅共享主机本机可初始化订单前缀" });
            const body = await readBody(req);
            const raw = String(body.prefix || "").trim();
            const meta = loadMeta();
            const current = String(asRecord(meta.company).orderPrefix || "").trim();
            if (current)
                return send(res, 409, { error: "订单前缀已初始化，修改需管理员二次确认", prefix: current });
            const prefix = raw ? validateOrderPrefix(raw) : ORDER_PREFIX_SUGGESTION;
            meta.company = normalizeCompany(Object.assign({}, meta.company, { orderPrefix: prefix }));
            saveMeta(meta);
            appendAudit({
                category: "system", type: "订单前缀", code: prefix, name: "公司订单前缀",
                change: "初始化为 " + prefix, detail: "共享主机首次引导设置（选填，留空使用建议值 " + ORDER_PREFIX_SUGGESTION + "）",
                operator: "共享主机初始化"
            });
            return send(res, 200, { ok: true, prefix, initialized: true, suggestion: ORDER_PREFIX_SUGGESTION });
        }
        if (pathname === "/api/auth/register-admin" && method === "POST") {
            const accounts = loadAccounts();
            if (accounts.some(a => normalizeRoleId(a.role) === "admin")) {
                return send(res, 409, { error: "系统已存在管理员账号，不支持重复注册" });
            }
            const body = await readBody(req);
            const account = String(body.account || "").trim();
            const no = String(body.no || "A001").trim() || "A001";
            const name = String(body.name || "").trim() || account;
            const phone = String(body.phone || "").trim();
            const rec = {
                account,
                name,
                no,
                phone,
                password: String(body.password || "").trim(),
                role: "admin"
            };
            if (!rec.account || !rec.no || rec.password.length < 4) {
                return send(res, 400, { error: "登录账号、工号必填，且密码至少 4 位" });
            }
            /* 共享主机初始化时的管理员设置：公司前缀选填，留空沿用建议值 */
            const rawPrefix = body.companyPrefix === undefined ? "" : String(body.companyPrefix || "").trim();
            const wantedPrefix = rawPrefix ? validateOrderPrefix(rawPrefix) : "";
            accounts.push(rec);
            saveAccounts(accounts);
            /* 仅当前缀尚未初始化（首次引导里没设）时落值；已有前缀必须走管理员二次确认 */
            if (wantedPrefix && loadOrders().length === 0) {
                const meta = loadMeta();
                const current = String(asRecord(meta.company).orderPrefix || "").trim();
                if (!current) {
                    meta.company = normalizeCompany(Object.assign({}, meta.company, { orderPrefix: wantedPrefix }));
                    saveMeta(meta);
                    appendAudit({
                        category: "system", type: "订单前缀", code: wantedPrefix, name: "公司订单前缀",
                        change: "未设置 → " + wantedPrefix,
                        detail: "共享主机初始化：管理员注册时设置（尚无订单，历史单号不受影响）",
                        operator: rec.name + " (" + rec.account + ")"
                    });
                }
            }
            const user = publicAccount(rec);
            return send(res, 200, { user, token: issueToken(user) });
        }
        if (pathname === "/api/login" && method === "POST") {
            const body = await readBody(req);
            const acc = findAccount(loadAccounts(), body.identifier);
            if (!acc || acc.password !== String(body.password || "").trim()) {
                return send(res, 401, { error: "账号/工号或密码不正确，请检查后重试" });
            }
            const user = publicAccount(acc);
            const out = { user, token: issueToken(user) };
            if (body.remember)
                out.rememberToken = issueRememberToken(acc.account);
            return send(res, 200, out);
        }
        if (pathname === "/api/login/token" && method === "POST") {
            const body = await readBody(req);
            const hit = verifyRememberToken(String(body.rememberToken || "").trim());
            if (!hit)
                return send(res, 401, { error: "免密登录已过期，请重新输入密码" });
            const acc = loadAccounts().find(a => a.account === hit.account);
            if (!acc)
                return send(res, 401, { error: "账号不存在，请重新登录" });
            const user = publicAccount(acc);
            return send(res, 200, { user, token: issueToken(user) });
        }
        // 多设备实时同步推送流（SSE，EventSource 通过 ?token= 鉴权）
        if (pathname === "/api/events" && method === "GET") {
            const tok = String(url.searchParams.get("token") || "").trim();
            const s = tok ? sessions.get(tok) : null;
            if (!s || s.exp < Date.now())
                return send(res, 401, { error: "未登录或令牌已过期" });
            res.writeHead(200, {
                "Content-Type": "text/event-stream; charset=utf-8",
                "Cache-Control": "no-cache, no-transform",
                "Connection": "keep-alive"
            });
            res.write("event: ready\ndata: " + JSON.stringify({ ok: true, online: sseClients.size + 1 }) + "\n\n");
            sseClients.add(res);
            req.on("close", () => sseClients.delete(res));
            return;
        }
        // OpenAPI 3.0 Schema 与 AI 协作技能指南（公开结构说明，不含任何业务或账号数据）
        if (pathname === "/api/openapi.json" && method === "GET") {
            const proto = req.headers["x-forwarded-proto"] || "http";
            const baseUrl = proto + "://" + (req.headers.host || ("localhost:" + PORT));
            return send(res, 200, buildOpenApiDoc(baseUrl));
        }
        if (pathname === "/api/ai/skill.md" && method === "GET") {
            const proto = req.headers["x-forwarded-proto"] || "http";
            const baseUrl = proto + "://" + (req.headers.host || ("localhost:" + PORT));
            return send(res, 200, buildAiSkillMarkdown(baseUrl), {
                "Content-Type": "text/markdown; charset=utf-8",
                "Content-Disposition": "inline; filename=emp-skill.md"
            });
        }
        if (pathname === "/api/ai/bridge.js" && method === "GET") {
            const proto = req.headers["x-forwarded-proto"] || "http";
            const ips = getLanIps();
            const hintUrl = String(url.searchParams.get("host") || "").trim() || (ips.length ? ("http://" + ips[0] + ":" + PORT) : (proto + "://" + (req.headers.host || ("localhost:" + PORT))));
            const apiKey = String(url.searchParams.get("key") || "").trim();
            const script = buildMcpBridgeScript({ hintUrl, apiKey });
            return send(res, 200, script, {
                "Content-Type": "application/javascript; charset=utf-8",
                "Content-Disposition": "attachment; filename=emp-mcp-bridge.js"
            });
        }
        // 以下接口全部需要登录（支持员工登录会话 Token 或管理员签发的长期 AI API Key）
        const user = authFromReq(req, url);
        if (!user)
            return send(res, 401, { error: "未登录或登录已过期，请重新登录" });
        if (pathname === "/api/me" && method === "GET")
            return send(res, 200, { user });
        if (pathname === "/api/server-info" && method === "GET") {
            const ips = getLanIps();
            const hn = os.hostname();
            const mdnsHost = hn.replace(/\.local$/i, "") + ".local";
            return send(res, 200, {
                projectId: PROJECT_ID,
                version: APP_VERSION,
                build: APP_BUILD,
                port: PORT,
                hostname: hn,
                mdnsUrl: "http://" + mdnsHost + ":" + PORT,
                ips,
                urls: ips.map(ip => "http://" + ip + ":" + PORT),
                onlineClients: sseClients.size,
                dataDir: DATA_DIR,
                defaultDataDir: DEFAULT_DATA_DIR,
                isCustomDataDir: path.resolve(DATA_DIR) !== path.resolve(DEFAULT_DATA_DIR),
                platform: process.platform
            });
        }
        // 服务端数据存储路径查询与迁移（管理员可远程切换共享主机的数据盘/NAS 目录）
        if (pathname === "/api/storage/config") {
            if (method === "GET") {
                return send(res, 200, {
                    dataDir: DATA_DIR,
                    defaultDataDir: DEFAULT_DATA_DIR,
                    backupDir: BACKUP_DIR,
                    isCustom: path.resolve(DATA_DIR) !== path.resolve(DEFAULT_DATA_DIR),
                    platform: process.platform
                });
            }
            if (method === "POST") {
                if (normalizeRoleId(user.role) !== "admin") {
                    return send(res, 403, { error: "仅管理员可更改服务端数据存储路径" });
                }
                const body = await readBody(req);
                const rawDir = String(body.dataDir || "").trim();
                const wantDefault = !rawDir || rawDir === "__default__";
                const newDir = wantDefault ? DEFAULT_DATA_DIR : path.resolve(rawDir);
                const oldDir = path.resolve(DATA_DIR);
                if (newDir === oldDir) {
                    return send(res, 200, { ok: true, unchanged: true, dataDir: DATA_DIR, defaultDataDir: DEFAULT_DATA_DIR });
                }
                if (newDir.startsWith(oldDir + path.sep)) {
                    return send(res, 400, { error: "不能将存储路径设置到当前数据目录的子文件夹内，请选择独立目录" });
                }
                fs.mkdirSync(newDir, { recursive: true });
                const probe = path.join(newDir, ".emp-write-test-" + Date.now());
                try {
                    fs.writeFileSync(probe, "ok");
                    fs.unlinkSync(probe);
                }
                catch (e) {
                    return send(res, 400, { error: "服务端目标目录无写入权限：" + errMsg(e) });
                }
                const targetHasData = fs.existsSync(path.join(newDir, "accounts.json")) || fs.existsSync(path.join(newDir, "products.json"));
                let migrated = false;
                if (!targetHasData && fs.existsSync(oldDir)) {
                    fs.cpSync(oldDir, newDir, { recursive: true, force: false });
                    migrated = true;
                }
                writeJsonAtomic(STORAGE_CONFIG_FILE, {
                    customDataDir: (newDir === path.resolve(DEFAULT_DATA_DIR)) ? "" : newDir,
                    updatedAt: stamp(),
                    updatedBy: actorLabel(user)
                });
                applyDataPaths(newDir === path.resolve(DEFAULT_DATA_DIR) ? "" : newDir);
                appendAudit({
                    category: "product",
                    type: "存储路径",
                    code: "DATA_DIR",
                    name: newDir,
                    change: migrated ? "迁移并切换数据存储目录" : "切换至已有数据目录",
                    detail: "原目录：" + oldDir,
                    operator: actorLabel(user)
                });
                broadcastChange("all");
                return send(res, 200, {
                    ok: true,
                    dataDir: DATA_DIR,
                    defaultDataDir: DEFAULT_DATA_DIR,
                    backupDir: BACKUP_DIR,
                    isCustom: path.resolve(DATA_DIR) !== path.resolve(DEFAULT_DATA_DIR),
                    migrated,
                    reusedExisting: targetHasData
                });
            }
        }
        if (pathname === "/api/me/profile" && method === "PUT") {
            const body = await readBody(req);
            const accounts = loadAccounts();
            const idx = accounts.findIndex(a => a.account === user.account);
            if (idx < 0)
                return send(res, 404, { error: "当前账号不存在" });
            const nextName = String(body.name || "").trim() || accounts[idx].account;
            const nextPhone = String(body.phone || "").trim();
            accounts[idx].name = nextName;
            accounts[idx].phone = nextPhone;
            if (body.avatar !== undefined) {
                const av = String(body.avatar || "").trim();
                if (av === "" || /^data\/uploads\/avatar-[a-zA-Z0-9._-]+$/.test(av)) {
                    accounts[idx].avatar = av;
                }
            }
            saveAccounts(accounts);
            const updated = publicAccount(accounts[idx]);
            for (const s of sessions.values()) {
                if (s && s.user && s.user.account === updated.account) {
                    s.user.name = updated.name;
                    s.user.phone = updated.phone;
                    s.user.avatar = updated.avatar;
                }
            }
            return send(res, 200, { ok: true, user: updated });
        }
        // 个人头像上传：落盘到外置数据目录 uploads/，返回相对路径，覆盖安装与数据迁移均保留
        if (pathname === "/api/me/avatar" && method === "POST") {
            const body = await readBody(req);
            const accounts = loadAccounts();
            const idx = accounts.findIndex(a => a.account === user.account);
            if (idx < 0)
                return send(res, 404, { error: "当前账号不存在" });
            const prev = String(accounts[idx].avatar || "").trim();
            let nextUrl = "";
            if (!body.clear) {
                const dataUrl = String(body.dataUrl || "");
                const m = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
                if (!m)
                    return send(res, 400, { error: "仅支持 PNG、JPG、WebP 格式头像" });
                const mime = m[1].toLowerCase();
                const ext = MIME_TO_EXT[mime] || ".png";
                const buf = Buffer.from(m[2].replace(/\s+/g, ""), "base64");
                if (!buf.length || buf.length > 2 * 1024 * 1024) {
                    return send(res, 400, { error: "头像大小不能超过 2 MB" });
                }
                const key = crypto.createHash("sha1").update(user.account).digest("hex").slice(0, 10);
                const fname = "avatar-" + key + "-" + Date.now() + "-" + crypto.randomBytes(3).toString("hex") + ext;
                fs.writeFileSync(path.join(UPLOADS_DIR, fname), buf);
                nextUrl = "data/uploads/" + fname;
            }
            accounts[idx].avatar = nextUrl;
            saveAccounts(accounts);
            if (/^data\/uploads\/avatar-[a-zA-Z0-9._-]+$/.test(prev)) {
                try {
                    const prevPath = path.join(UPLOADS_DIR, path.basename(prev));
                    if (prev !== nextUrl && fs.existsSync(prevPath))
                        fs.unlinkSync(prevPath);
                }
                catch (e) { }
            }
            const updated = publicAccount(accounts[idx]);
            for (const s of sessions.values()) {
                if (s && s.user && s.user.account === updated.account)
                    s.user.avatar = updated.avatar;
            }
            return send(res, 200, { ok: true, url: nextUrl, user: updated });
        }
        if (pathname === "/api/me/password" && method === "POST") {
            const body = await readBody(req);
            const oldPassword = String(body.oldPassword || "").trim();
            const newPassword = String(body.newPassword || "").trim();
            if (!oldPassword || newPassword.length < 4) {
                return send(res, 400, { error: "请填写当前密码，且新密码至少 4 位" });
            }
            const accounts = loadAccounts();
            const idx = accounts.findIndex(a => a.account === user.account);
            if (idx < 0)
                return send(res, 404, { error: "当前账号不存在" });
            if (accounts[idx].password !== oldPassword) {
                return send(res, 400, { error: "当前密码不正确" });
            }
            accounts[idx].password = newPassword;
            saveAccounts(accounts);
            revokeAccountTokens(user.account);
            return send(res, 200, { ok: true });
        }
        if (pathname === "/api/logout" && method === "POST") {
            const m = /^Bearer\s+(\S+)$/i.exec(req.headers.authorization || "");
            if (m)
                sessions.delete(m[1]);
            try {
                const body = await readBody(req);
                if (body && body.rememberToken)
                    revokeRememberToken(String(body.rememberToken));
            }
            catch (e) { }
            return send(res, 200, { ok: true });
        }
        // 本地图片上传：直接落盘到项目目录 data/uploads/，返回相对路径确保原图删除后仍可加载
        if (pathname === "/api/upload-image" && method === "POST") {
            if (!hasPerm(user, "prod:create") && !hasPerm(user, "prod:edit") && !hasPerm(user, "po:manage") && !hasPerm(user, "role:manage") && !hasPerm(user, "tax:manage")) {
                return send(res, 403, { error: "当前岗位无权上传图片" });
            }
            const body = await readBody(req);
            const dataUrl = String(body.dataUrl || "");
            const m = /^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/i.exec(dataUrl);
            if (!m)
                return send(res, 400, { error: "仅支持 PNG、JPG、WebP、GIF 格式图片" });
            const mime = m[1].toLowerCase();
            const ext = MIME_TO_EXT[mime] || ".jpg";
            const buf = Buffer.from(m[2].replace(/\s+/g, ""), "base64");
            if (!buf.length || buf.length > 10 * 1024 * 1024) {
                return send(res, 400, { error: "图片大小不能超过 10 MB" });
            }
            const fname = "img-" + Date.now() + "-" + crypto.randomBytes(4).toString("hex") + ext;
            const savedPath = path.join(UPLOADS_DIR, fname);
            fs.writeFileSync(savedPath, buf);
            const localUrl = "data/uploads/" + fname;
            return send(res, 200, { url: localUrl, localUrl, source: "local" });
        }
        // 链接图片下载持久化：将远程图片链接下载并保存到项目目录 data/uploads/
        if (pathname === "/api/fetch-image" && method === "POST") {
            if (!hasPerm(user, "prod:create") && !hasPerm(user, "prod:edit") && !hasPerm(user, "po:manage")) {
                return send(res, 403, { error: "当前岗位无权保存图片" });
            }
            const body = await readBody(req);
            const localUrl = await downloadImageToUploads(body.url);
            return send(res, 200, { url: localUrl, localUrl, source: "local" });
        }
        // 实时天气与地址解析（中国优先中国气象局 NMC 官方数据，国际走 Open-Meteo）
        if (pathname === "/api/weather" && method === "GET") {
            const qCity = String(url.searchParams.get("city") || "").trim();
            const qProvince = String(url.searchParams.get("province") || "").trim();
            const qDistrict = String(url.searchParams.get("district") || "").trim();
            const qCountry = String(url.searchParams.get("country") || "").trim();
            const qLat = url.searchParams.get("lat");
            const qLon = url.searchParams.get("lon");
            const qForce = url.searchParams.get("force") === "1";
            const info = await resolveWeatherInfo({
                city: qCity,
                province: qProvince,
                district: qDistrict,
                country: qCountry,
                force: qForce,
                lat: qLat !== null && qLat !== "" ? Number(qLat) : NaN,
                lon: qLon !== null && qLon !== "" ? Number(qLon) : NaN
            });
            return send(res, 200, info);
        }
        // 中国完整省-市-区/县级联数据（离线本地 geo-cn.json）
        if (pathname === "/api/geo/cn" && method === "GET") {
            return send(res, 200, { ok: true, data: loadCnGeoJson() });
        }
        // 全球省（州）/ 城市级联数据（零依赖按需拉取并缓存 24 小时）
        if (pathname === "/api/geo/states" && method === "GET") {
            const iso2 = String(url.searchParams.get("iso2") || "").trim().toUpperCase();
            if (!/^[A-Z]{2}$/.test(iso2))
                return send(res, 400, { error: "无效的国家代码" });
            const ck = "states:" + iso2;
            const hit = geoCache.get(ck);
            if (hit && (Date.now() - hit.ts) < 24 * 60 * 60 * 1000)
                return send(res, 200, hit.data);
            try {
                const resp = await fetchJsonHttps("https://countriesnow.space/api/v0.1/countries/states/q?iso2=" + encodeURIComponent(iso2), 6000);
                const list = (resp && resp.data && Array.isArray(resp.data.states)) ? resp.data.states.map((s) => String(s.name || "").trim()).filter(Boolean) : [];
                const data = { ok: true, iso2, states: list };
                geoCache.set(ck, { ts: Date.now(), data });
                return send(res, 200, data);
            }
            catch (e) {
                return send(res, 200, { ok: false, iso2, states: [] });
            }
        }
        if (pathname === "/api/geo/cities" && method === "GET") {
            const country = String(url.searchParams.get("country") || "").trim();
            const state = String(url.searchParams.get("state") || "").trim();
            if (!country)
                return send(res, 400, { error: "缺少国家名称" });
            const ck = "cities:" + country + "|" + state;
            const hit = geoCache.get(ck);
            if (hit && (Date.now() - hit.ts) < 24 * 60 * 60 * 1000)
                return send(res, 200, hit.data);
            try {
                const apiUrl = state
                    ? ("https://countriesnow.space/api/v0.1/countries/state/cities/q?country=" + encodeURIComponent(country) + "&state=" + encodeURIComponent(state))
                    : ("https://countriesnow.space/api/v0.1/countries/cities/q?country=" + encodeURIComponent(country));
                const resp = await fetchJsonHttps(apiUrl, 6000);
                const list = (resp && Array.isArray(resp.data)) ? resp.data.map((x) => String(x || "").trim()).filter(Boolean) : [];
                const data = { ok: true, country, state, cities: list };
                geoCache.set(ck, { ts: Date.now(), data });
                return send(res, 200, data);
            }
            catch (e) {
                return send(res, 200, { ok: false, country, state, cities: [] });
            }
        }
        // 员工账号管理（支持老板→全部、主管→下层含仓管、仓管→仓库工人）
        if (pathname.startsWith("/api/accounts")) {
            if (!hasPerm(user, "acct:manage"))
                return send(res, 403, { error: "当前岗位无权管理员工账号" });
            let accounts = loadAccounts();
            const allowedRoles = getManageableRoleIds(user).filter(r => r !== "admin");
            const adminExists = accounts.some(a => normalizeRoleId(a.role) === "admin");
            if (pathname === "/api/accounts" && method === "GET") {
                const visible = accounts.filter(a => allowedRoles.includes(normalizeRoleId(a.role)));
                return send(res, 200, {
                    accounts: visible.map(publicAccount),
                    manageableRoles: allowedRoles,
                    adminExists,
                    adminLocked: true
                });
            }
            if (pathname === "/api/accounts" && method === "POST") {
                const body = await readBody(req);
                const targetRole = normalizeRoleId(body.role);
                if (targetRole === "admin")
                    return send(res, 403, { error: "管理员（老板）账号唯一，不可再开通第二个管理员账号" });
                if (!allowedRoles.includes(targetRole))
                    return send(res, 403, { error: "无权开通「" + getRoleObj(targetRole).name + "」账号" });
                const account = String(body.account || "").trim();
                const rec = {
                    account,
                    name: String(body.name || "").trim() || account,
                    no: String(body.no || "").trim(),
                    phone: String(body.phone || "").trim(),
                    password: String(body.password || "").trim(),
                    role: targetRole
                };
                if (!rec.account || !rec.no || rec.password.length < 4)
                    return send(res, 400, { error: "登录账号与工号必填，密码至少 4 位" });
                const ids = [rec.account, rec.no].map(x => x.toLowerCase());
                if (accounts.some(a => [a.account, a.no].some(x => ids.includes(String(x || "").toLowerCase()))))
                    return send(res, 409, { error: "登录账号或工号已被其他员工使用，不可重复" });
                accounts.push(rec);
                saveAccounts(accounts);
                return send(res, 200, { account: publicAccount(rec) });
            }
            const m = /^\/api\/accounts\/([^/]+)$/.exec(pathname);
            if (m && (method === "PUT" || method === "DELETE")) {
                const key = m[1];
                const idx = accounts.findIndex(a => a.account === key);
                if (idx < 0)
                    return send(res, 404, { error: "员工账号不存在" });
                if (!canManageTargetRole(user, accounts[idx].role))
                    return send(res, 403, { error: "无权操作上级或同级岗位账号" });
                if (method === "DELETE") {
                    if (normalizeRoleId(accounts[idx].role) === "admin" && accounts.filter(a => normalizeRoleId(a.role) === "admin").length <= 1)
                        return send(res, 400, { error: "至少保留一个管理员账号" });
                    if (key === user.account)
                        return send(res, 400, { error: "不能删除当前登录的账号" });
                    accounts.splice(idx, 1);
                    saveAccounts(accounts);
                    return send(res, 200, { ok: true });
                }
                const body = await readBody(req);
                const nextRole = normalizeRoleId(body.role || accounts[idx].role);
                const curRole = normalizeRoleId(accounts[idx].role);
                if (curRole === "admin" || nextRole === "admin") {
                    return send(res, 403, { error: "管理员（老板）账号唯一，不可分配或变更该岗位" });
                }
                if (!allowedRoles.includes(nextRole))
                    return send(res, 403, { error: "无权将账号分配至「" + getRoleObj(nextRole).name + "」" });
                const nextAccount = String(body.account || key).trim();
                const rec = {
                    account: nextAccount,
                    name: String(body.name || "").trim() || nextAccount,
                    no: String(body.no || "").trim(),
                    phone: body.phone !== undefined ? String(body.phone || "").trim() : String(accounts[idx].phone || "").trim(),
                    password: String(body.password || accounts[idx].password).trim(),
                    role: nextRole,
                    avatar: String(accounts[idx].avatar || "").trim()
                };
                if (!rec.account || !rec.no || rec.password.length < 4)
                    return send(res, 400, { error: "登录账号与工号必填，密码至少 4 位" });
                const others = accounts.filter((_, i) => i !== idx);
                const ids = [rec.account, rec.no].map(x => x.toLowerCase());
                if (others.some(a => [a.account, a.no].some(x => ids.includes(String(x || "").toLowerCase()))))
                    return send(res, 409, { error: "登录账号或工号已被其他员工使用，不可重复" });
                accounts[idx] = rec;
                saveAccounts(accounts);
                return send(res, 200, { account: publicAccount(rec) });
            }
        }
        // AI Agent 接入密钥管理（仅管理员可开通、启用/停用或吊销，权限实时跟随所绑定员工岗位）
        if (pathname === "/api/ai-keys" || /^\/api\/ai-keys\/[^/]+$/.test(pathname)) {
            if (normalizeRoleId(user.role) !== "admin") {
                return send(res, 403, { error: "仅管理员可管理 AI Agent 接入密钥" });
            }
            const keys = loadApiKeys();
            const accounts = loadAccounts();
            const roles = loadMeta().roles;
            const formatKeyItem = (k) => {
                const acc = accounts.find(a => a.account === k.account);
                const rObj = acc ? roles.find(r => r.id === normalizeRoleId(acc.role)) : null;
                return {
                    id: k.id,
                    keyPrefix: k.keyPrefix,
                    account: k.account,
                    accountName: acc ? (acc.name || acc.account) : "（账号已删除）",
                    accountExists: !!acc,
                    role: acc ? normalizeRoleId(acc.role) : "",
                    roleName: rObj ? rObj.name : (acc ? acc.role : "已失效"),
                    label: k.label,
                    enabled: k.enabled !== false,
                    createdBy: k.createdBy || "",
                    createdAt: k.createdAt || "",
                    lastUsedAt: k.lastUsedAt || "",
                    useCount: Number(k.useCount) || 0
                };
            };
            if (pathname === "/api/ai-keys" && method === "GET") {
                const hn = os.hostname();
                const mdnsHost = hn.replace(/\.local$/i, "") + ".local";
                return send(res, 200, {
                    keys: keys.map(formatKeyItem),
                    accounts: accounts.map(a => {
                        const rObj = roles.find(r => r.id === normalizeRoleId(a.role));
                        return { account: a.account, name: a.name || a.account, no: a.no, role: normalizeRoleId(a.role), roleName: rObj ? rObj.name : a.role };
                    }),
                    hostname: hn,
                    mdnsUrl: "http://" + mdnsHost + ":" + PORT,
                    lanUrls: getLanIps().map(ip => "http://" + ip + ":" + PORT)
                });
            }
            if (pathname === "/api/ai-keys" && method === "POST") {
                const body = await readBody(req);
                const targetAccount = String(body.account || "").trim();
                const label = String(body.label || "").trim() || "AI 助手";
                const acc = accounts.find(a => a.account === targetAccount);
                if (!acc)
                    return send(res, 404, { error: "所选员工账号不存在" });
                const rawKey = "sk_emp_" + crypto.randomBytes(20).toString("hex");
                const rec = {
                    id: "ak_" + Date.now() + "_" + crypto.randomBytes(3).toString("hex"),
                    keyHash: hashToken(rawKey),
                    keyPrefix: rawKey.slice(0, 14) + "••••" + rawKey.slice(-4),
                    account: acc.account,
                    label,
                    enabled: true,
                    createdBy: user.account,
                    createdAt: stamp(),
                    lastUsedAt: "",
                    useCount: 0
                };
                keys.unshift(rec);
                saveApiKeys(keys);
                appendAudit({
                    category: "product",
                    type: "AI密钥",
                    code: rec.keyPrefix,
                    name: (acc.name || acc.account) + " · " + label,
                    change: "签发 AI Agent 接入密钥",
                    detail: "权限跟随岗位：" + getRoleObj(acc.role).name,
                    operator: actorLabel(user)
                });
                return send(res, 200, { apiKey: rawKey, item: formatKeyItem(rec) });
            }
            const km = /^\/api\/ai-keys\/([^/]+)$/.exec(pathname);
            if (km) {
                const kid = km[1];
                const idx = keys.findIndex(k => k.id === kid);
                if (idx < 0)
                    return send(res, 404, { error: "密钥记录不存在" });
                if (method === "PATCH") {
                    const body = await readBody(req);
                    if (typeof body.enabled === "boolean")
                        keys[idx].enabled = body.enabled;
                    if (typeof body.label === "string" && body.label.trim())
                        keys[idx].label = body.label.trim();
                    saveApiKeys(keys);
                    return send(res, 200, { item: formatKeyItem(keys[idx]) });
                }
                if (method === "DELETE") {
                    const removed = keys.splice(idx, 1)[0];
                    saveApiKeys(keys);
                    appendAudit({
                        category: "product",
                        type: "AI密钥",
                        code: removed.keyPrefix,
                        name: removed.account + " · " + removed.label,
                        change: "吊销并删除 AI 接入密钥",
                        detail: "密钥已立即失效",
                        operator: actorLabel(user)
                    });
                    return send(res, 200, { ok: true });
                }
            }
        }
        // 产品数据：读取与持久化至本地 data/products.json
        if (pathname === "/api/products") {
            if (method === "GET") {
                const records = await readTable();
                return send(res, 200, { records, source: "局域网共享数据库", tableId: TABLE_ID, syncedAt: stamp() });
            }
            if (method === "POST") {
                const body = await readBody(req);
                const rec = await doCreateProduct(user, body);
                return send(res, 200, { record: rec, recordId: rec._recordId, source: "局域网共享数据库" });
            }
        }
        if (pathname === "/api/products/batch-delete" && method === "POST") {
            if (!hasPerm(user, "prod:delete"))
                return send(res, 403, { error: "当前岗位无权删除产品" });
            const body = await readBody(req);
            const codes = Array.isArray(body.codes) ? body.codes.map((c) => String(c || "").trim()).filter(Boolean) : [];
            if (!codes.length)
                return send(res, 400, { error: "请选择需要删除的产品" });
            let records = await readTable();
            let deleted = 0;
            const failed = [];
            for (const code of codes) {
                const target = findRecordByKey(records, code);
                if (!target) {
                    failed.push({ code, error: "未找到记录" });
                    continue;
                }
                records = records.filter(r => r !== target);
                deleted++;
            }
            if (deleted > 0) {
                writeTable(records);
                backupCache("batch-delete");
            }
            return send(res, 200, { deleted, failed, source: "局域网共享数据库" });
        }
        if (pathname === "/api/products/batch-import" && method === "POST") {
            const body = await readBody(req);
            const out = await doBatchImportProducts(user, body.records, body.duplicatePolicy);
            return send(res, 200, out);
        }
        const pm = /^\/api\/products\/([^/]+)$/.exec(pathname);
        if (pm && (method === "PUT" || method === "DELETE")) {
            const rawKey = pm[1];
            if (method === "PUT") {
                const body = await readBody(req);
                const target = await doUpdateProduct(user, rawKey, body, false);
                return send(res, 200, { record: target, recordId: target._recordId || "", source: "局域网共享数据库" });
            }
            await doDeleteProduct(user, rawKey);
            return send(res, 200, { ok: true, source: "局域网共享数据库" });
        }
        // 本机扩展副库：分类、标签、产品库存与安全库存、已保存筛选视图、角色权限
        if (pathname === "/api/meta") {
            if (method === "GET")
                return send(res, 200, { meta: loadMeta() });
            if (method === "PUT") {
                if (!hasPerm(user, "tax:manage") && !hasPerm(user, "bill:manage") && !hasPerm(user, "prod:create") && !hasPerm(user, "po:manage") && !hasPerm(user, "role:manage")) {
                    return send(res, 403, { error: "当前岗位无权修改配置" });
                }
                const body = await readBody(req);
                const cur = loadMeta();
                if (Array.isArray(body.categories) && hasPerm(user, "tax:manage"))
                    cur.categories = body.categories;
                if (Array.isArray(body.tags) && hasPerm(user, "tax:manage"))
                    cur.tags = body.tags;
                if (Array.isArray(body.suppliers) && hasPerm(user, "tax:manage"))
                    cur.suppliers = body.suppliers;
                if (Array.isArray(body.shelves) && hasPerm(user, "tax:manage"))
                    cur.shelves = body.shelves;
                if (body.productExt && typeof body.productExt === "object")
                    cur.productExt = body.productExt;
                if (Array.isArray(body.savedViews))
                    cur.savedViews = body.savedViews;
                if (body.monthlyBills && typeof body.monthlyBills === "object" && hasPerm(user, "bill:manage"))
                    cur.monthlyBills = body.monthlyBills;
                if (body.company && typeof body.company === "object" && (hasPerm(user, "role:manage") || hasPerm(user, "tax:manage"))) {
                    const oldPrefix = String(asRecord(cur.company).orderPrefix || "").trim();
                    const provided = Object.prototype.hasOwnProperty.call(body.company, "orderPrefix");
                    const nextPrefix = provided ? String(body.company.orderPrefix || "").trim() : oldPrefix;
                    if (provided && nextPrefix !== oldPrefix && normalizeRoleId(user.role) !== "admin") {
                        return send(res, 403, { error: "订单前缀仅管理员可在「公司信息 → 订单前缀」中二次确认后修改" });
                    }
                    const nextCompany = normalizeCompany(body.company);
                    nextCompany.orderPrefix = oldPrefix; // 前缀只能走专用接口，避免静默覆盖
                    cur.company = nextCompany;
                }
                if (Array.isArray(body.poTemplates) && (hasPerm(user, "po:manage") || hasPerm(user, "role:manage") || hasPerm(user, "tax:manage")))
                    cur.poTemplates = normalizePoTemplateList(body.poTemplates);
                if (typeof body.activePoTemplateId === "string" && (hasPerm(user, "po:manage") || hasPerm(user, "role:manage") || hasPerm(user, "tax:manage")))
                    cur.activePoTemplateId = String(body.activePoTemplateId).trim().slice(0, 64) || "tpl_classic_cn";
                if (Array.isArray(body.roles) && hasPerm(user, "role:manage"))
                    cur.roles = mergeRoles(body.roles);
                saveMeta(cur);
                return send(res, 200, { meta: cur });
            }
        }
        // 采购订货单管理（本机扩展副库，支持草稿 → 已下单 → 已到货入库自动加库存）
        if (pathname === "/api/orders") {
            if (method === "GET")
                return send(res, 200, { orders: loadOrders() });
            if (method === "POST") {
                const body = await readBody(req);
                return send(res, 200, await doCreateOrder(user, body));
            }
        }
        /* ===== 公司订单前缀：读取 / 管理员二次确认修改 ===== */
        if (pathname === "/api/company/order-prefix" && method === "GET") {
            return send(res, 200, {
                prefix: loadOrderPrefix(),
                suggestion: ORDER_PREFIX_SUGGESTION,
                format: "{公司前缀}-{业务日期}-{当日序列}（单据类型段预留，当前省略）",
                hostId: PROJECT_ID || ACTIVE_INSTANCE,
                adminOnly: true,
                confirmHint: "历史单号不变，新单号使用新前缀"
            });
        }
        if (pathname === "/api/company/order-prefix" && method === "PUT") {
            if (normalizeRoleId(user.role) !== "admin")
                return send(res, 403, { error: "仅管理员可修改公司订单前缀" });
            const body = await readBody(req);
            const prefix = validateOrderPrefix(body.prefix);
            if (body.confirm !== true || String(body.confirmText || "").trim() !== prefix) {
                return send(res, 400, { error: "修改前缀需二次确认：请勾选确认并再次输入新前缀「" + prefix + "」" });
            }
            const meta = loadMeta();
            const oldPrefix = String(asRecord(meta.company).orderPrefix || "").trim() || ORDER_PREFIX_SUGGESTION;
            if (oldPrefix === prefix)
                return send(res, 400, { error: "新前缀与当前前缀相同，无需修改" });
            meta.company = normalizeCompany(Object.assign({}, meta.company, { orderPrefix: prefix }));
            saveMeta(meta);
            appendAudit({
                category: "system", type: "订单前缀", code: prefix, name: "公司订单前缀",
                change: oldPrefix + " → " + prefix,
                detail: "管理员二次确认修改；历史单号不变，新单号使用新前缀；新前缀计数桶从 1 开始",
                operator: actorLabel(user)
            });
            return send(res, 200, {
                ok: true, prefix, oldPrefix,
                message: "历史单号不变，新单号使用新前缀"
            });
        }
        if (pathname === "/api/order-number/preview" && method === "GET") {
            return send(res, 200, previewOrderNo(url.searchParams.get("date")));
        }
        /* ===== 订单迁移/合并导入：先预检，再明确处理冲突，禁止静默覆盖 ===== */
        if (pathname === "/api/orders/import/check" && method === "POST") {
            if (normalizeRoleId(user.role) !== "admin")
                return send(res, 403, { error: "仅管理员可执行订单迁移/合并导入预检" });
            const body = await readBody(req);
            const list = Array.isArray(body.orders) ? body.orders : [];
            const conflicts = detectOrderConflicts(list);
            return send(res, 200, { total: list.length, conflicts, clean: conflicts.length === 0 });
        }
        if (pathname === "/api/orders/import" && method === "POST") {
            if (normalizeRoleId(user.role) !== "admin")
                return send(res, 403, { error: "仅管理员可执行订单迁移/合并导入" });
            const body = await readBody(req);
            const list = Array.isArray(body.orders) ? body.orders : [];
            if (!list.length)
                return send(res, 400, { error: "没有可导入的订单" });
            if (list.length > 2000)
                return send(res, 400, { error: "单次最多导入 2000 条订单" });
            const policy = String(body.duplicatePolicy || "reject").trim();
            if (policy !== "reject" && policy !== "skip") {
                return send(res, 400, { error: "冲突处理只支持 reject（阻止导入）或 skip（明确跳过），不允许覆盖已有单号" });
            }
            const conflicts = detectOrderConflicts(list);
            if (policy === "reject" && conflicts.length) {
                const sample = conflicts.slice(0, 5).map(c => String(c.orderNo)).join("、");
                return send(res, 409, {
                    error: "检测到 " + conflicts.length + " 个订单号冲突，已阻止导入：" + sample + (conflicts.length > 5 ? " …" : "") + "；请改用「跳过冲突」或先处理冲突单号",
                    conflicts, total: list.length, blocked: true
                });
            }
            const result = await withOrderTx(() => {
                const live = detectOrderConflicts(list);
                if (policy === "reject" && live.length)
                    throw httpErr(409, "并发期间出现新的单号冲突，已阻止导入");
                const skipIdx = new Set(live.map(c => Number(c.index)));
                const incoming = list.filter((_raw, i) => !skipIdx.has(i));
                const orders = loadOrders();
                const counters = loadOrderCounters();
                const snapshot = JSON.parse(JSON.stringify(counters));
                const added = [];
                incoming.forEach(raw => {
                    const o = Object.assign({ createdAt: stamp(), updatedAt: stamp() }, asRecord(raw));
                    if (!o.id)
                        o.id = "po_" + Date.now() + "_" + crypto.randomBytes(3).toString("hex");
                    added.push(o);
                    /* 导入单带序号字段时推进计数表，避免后续取号撞上导入的历史单号 */
                    const prefix = String(o.companyPrefix || "").trim();
                    const docType = String(o.docType || o.doc_type || ORDER_DOC_TYPE_DEFAULT);
                    const bizDate = normalizeBizDate(o.bizDate);
                    const seq = Math.round(Number(o.seq) || 0);
                    if (prefix && seq > 0) {
                        const c = findCounter(counters, prefix, docType, bizDate);
                        const next = seq + 1;
                        if (!c)
                            counters.push({ company_prefix: prefix, doc_type: docType, biz_date: bizDate, next_seq: next, updatedAt: stamp() });
                        else if (Math.round(Number(c.next_seq) || 1) < next) {
                            c.next_seq = next;
                            c.updatedAt = stamp();
                        }
                    }
                });
                const merged = added.concat(orders);
                saveOrderCounters(counters);
                try {
                    saveOrders(merged);
                }
                catch (e) {
                    saveOrderCounters(snapshot);
                    throw e;
                }
                appendAudit({
                    category: "product", type: "订单迁移导入", code: "导入 " + added.length + " 条",
                    name: "订单合并导入", change: "新增 " + added.length + " · 跳过冲突 " + live.length,
                    detail: "冲突策略：" + policy + "（禁止覆盖）；单号冲突已明确提示，操作员：" + actorLabel(user),
                    operator: actorLabel(user)
                });
                return { imported: added.length, skipped: live.length, conflicts: live, orders: merged, policy };
            });
            return send(res, 200, result);
        }
        const om = /^\/api\/orders\/([^/]+)(\/receive)?$/.exec(pathname);
        if (om) {
            const oid = om[1];
            const isReceive = !!om[2];
            const orders = loadOrders();
            const idx = orders.findIndex(o => o.id === oid);
            if (idx < 0)
                return send(res, 404, { error: "订货单不存在" });
            if (isReceive && method === "POST") {
                if (!hasPerm(user, "inv:in") && !hasPerm(user, "po:manage"))
                    return send(res, 403, { error: "当前岗位无权确认到货入库" });
                const order = orders[idx];
                if (order.status === "received")
                    return send(res, 400, { error: "该订货单已完成到货入库，请勿重复操作" });
                const meta = loadMeta();
                const items = Array.isArray(order.items) ? order.items : [];
                let totalQty = 0;
                items.forEach((it) => {
                    const code = String(it.code || "").trim();
                    const sku = String(it.sku || "").trim();
                    const extKey = String(it.recordKey || (sku ? (code + "::" + sku) : code)).trim();
                    const qty = Math.max(0, Math.round(Number(it.qty) || 0));
                    if (!code || qty <= 0)
                        return;
                    const prev = Object.assign({ categoryId: "", tagIds: [], supplierId: "", shelfId: "", stock: 0, safetyStock: 10 }, meta.productExt[extKey] || meta.productExt[code] || {});
                    const oldS = Number(prev.stock) || 0;
                    prev.stock = oldS + qty;
                    meta.productExt[extKey] = prev;
                    totalQty += qty;
                    appendAudit({
                        category: "inventory",
                        type: "入库",
                        code: sku ? (code + " [" + sku + "]") : code,
                        name: String(it.name || code),
                        change: "+" + qty + " → 结余 " + prev.stock,
                        detail: "采购单到货入库（" + (order.orderNo || order.id) + "）",
                        operator: user.name + " (" + user.account + ")"
                    });
                });
                saveMeta(meta);
                order.status = "received";
                order.receivedAt = stamp();
                order.updatedAt = stamp();
                orders[idx] = order;
                saveOrders(orders);
                return send(res, 200, { order, meta, totalQty, logs: loadAudit() });
            }
            if (method === "PUT") {
                if (!hasPerm(user, "po:manage"))
                    return send(res, 403, { error: "当前岗位无权修改订货单" });
                const body = await readBody(req);
                /* 编号字段不可变：历史订单号永不改变，前缀/单据类型/业务日期/序号同样锁定 */
                const prev = asRecord(orders[idx]);
                orders[idx] = Object.assign({}, prev, body, {
                    id: oid,
                    orderNo: prev.orderNo,
                    companyPrefix: prev.companyPrefix,
                    docType: prev.docType,
                    doc_type: prev.doc_type,
                    bizDate: prev.bizDate,
                    seq: prev.seq,
                    allocatedBy: prev.allocatedBy,
                    updatedAt: stamp()
                });
                saveOrders(orders);
                return send(res, 200, { order: orders[idx], orders });
            }
            if (method === "DELETE") {
                if (!hasPerm(user, "po:manage"))
                    return send(res, 403, { error: "当前岗位无权删除订货单" });
                orders.splice(idx, 1);
                saveOrders(orders);
                return send(res, 200, { ok: true, orders });
            }
        }
        if (pathname === "/api/meta/views" && method === "PUT") {
            const body = await readBody(req);
            const cur = loadMeta();
            if (Array.isArray(body.savedViews))
                cur.savedViews = body.savedViews;
            saveMeta(cur);
            return send(res, 200, { savedViews: cur.savedViews });
        }
        // 库存调整（入库 / 出库 / 盘点设值）并自动写入变更流水
        if (pathname === "/api/inventory/adjust" && method === "POST") {
            const body = await readBody(req);
            return send(res, 200, doAdjustInventory(user, body));
        }
        // 变更与审计日志
        if (pathname === "/api/audit") {
            if (method === "GET")
                return send(res, 200, { logs: loadAudit() });
            if (method === "POST") {
                if (user.role === "viewer")
                    return send(res, 403, { error: "只读账号不能写入审计日志" });
                const body = await readBody(req);
                const log = appendAudit({
                    category: String(body.category || "product"),
                    type: String(body.type || "编辑"),
                    code: String(body.code || ""),
                    name: String(body.name || ""),
                    change: String(body.change || ""),
                    detail: String(body.detail || ""),
                    operator: user.name + " (" + user.account + ")"
                });
                return send(res, 200, { log });
            }
        }
        // 批量更新产品（支持批量改负责人 / 批量调价）
        if (pathname === "/api/products/batch-update" && method === "POST") {
            if (!hasPerm(user, "prod:edit"))
                return send(res, 403, { error: "当前岗位无权批量修改产品" });
            const body = await readBody(req);
            const updates = Array.isArray(body.updates) ? body.updates : [];
            if (!updates.length)
                return send(res, 400, { error: "没有需要修改的产品" });
            const records = await readTable();
            const byCode = new Map(records.map(r => [String(r["产品货号"] || ""), r]));
            let updated = 0;
            const failed = [];
            for (const item of updates) {
                const code = String(item.code || "").trim();
                const target = byCode.get(code);
                if (!target) {
                    failed.push({ code, error: "未找到记录" });
                    continue;
                }
                const merged = Object.assign({}, target, item.patch || {});
                const rec = flatten(merged);
                rec["产品货号"] = code;
                rec["录入账号"] = user.account;
                try {
                    validate(rec, records, "edit", code);
                    Object.assign(target, rec);
                    updated++;
                }
                catch (e) {
                    failed.push({ code, error: errMsg(e) || "更新失败" });
                }
            }
            if (updated > 0) {
                writeTable(records);
                backupCache("batch-update");
            }
            return send(res, 200, { updated, failed, source: "局域网共享数据库" });
        }
        // 意见反馈落盘（所有已登录员工均可提交，保存在本机 data/feedback.json）
        if (pathname === "/api/feedback" && method === "POST") {
            const body = await readBody(req);
            const content = String(body.content || "").trim();
            if (!content)
                return send(res, 400, { error: "请填写反馈内容" });
            const list = readJson(FEEDBACK_FILE, []);
            const arr = Array.isArray(list) ? list : [];
            arr.unshift({
                id: "fb_" + Date.now(),
                type: String(body.type || "功能建议").trim(),
                content,
                contact: String(body.contact || "").trim(),
                user: user.name + " (" + user.account + ")",
                version: APP_VERSION,
                time: stamp()
            });
            writeJsonAtomic(FEEDBACK_FILE, arr.slice(0, 500));
            return send(res, 200, { ok: true });
        }
        // 完整备份包下载（.zip，包含 data/ 全部 JSON 数据与 data/uploads/ 所有图片，仅管理员）
        if (pathname === "/api/backup/full" && method === "GET") {
            if (normalizeRoleId(user.role) !== "admin")
                return send(res, 403, { error: "仅管理员可导出完整备份包" });
            const entries = [];
            ["project-id.txt", "products.json", "meta.json", "orders.json", "order-counters.json", "audit.json", "accounts.json", "cache.json", "api_keys.json"].forEach(fname => {
                const fp = path.join(DATA_DIR, fname);
                if (fs.existsSync(fp))
                    entries.push({ name: "data/" + fname, data: fs.readFileSync(fp) });
            });
            if (fs.existsSync(UPLOADS_DIR)) {
                fs.readdirSync(UPLOADS_DIR).forEach(fname => {
                    if (!/^[a-zA-Z0-9._-]+$/.test(fname))
                        return;
                    const fp = path.join(UPLOADS_DIR, fname);
                    if (fs.statSync(fp).isFile())
                        entries.push({ name: "data/uploads/" + fname, data: fs.readFileSync(fp) });
                });
            }
            const zipBuf = buildZipBuffer(entries);
            const filename = "emp-full-backup-" + stamp().replace(/[\s:-]/g, "").slice(0, 12) + ".zip";
            return send(res, 200, zipBuf, {
                "Content-Type": "application/zip",
                "Content-Disposition": "attachment; filename=" + filename
            });
        }
        // 备份 CSV 下载（管理员）
        if (pathname === "/api/backup/csv" && method === "GET") {
            if (user.role !== "admin")
                return send(res, 403, { error: "仅管理员可导出备份" });
            const records = await readTable();
            const cols = TEXT_FIELDS.concat(IMAGE_FIELDS, ["产品成本价", "成本货币", "更新时间"]);
            const escCsv = (v) => {
                const s = String(v == null ? "" : v);
                return /[",\r\n]/.test(s) ? ('"' + s.replace(/"/g, '""') + '"') : s;
            };
            const csv = "\uFEFF" + cols.map(escCsv).join(",") + "\r\n" +
                records.map(r => cols.map(c => escCsv(r[c])).join(",")).join("\r\n");
            const filename = "products-backup-" + stamp().slice(0, 10).replace(/-/g, "") + ".csv";
            return send(res, 200, csv, {
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": "attachment; filename=" + filename
            });
        }
        return send(res, 404, { error: "接口不存在" });
    }
    catch (e) {
        const err = asRecord(e);
        console.error("[" + stamp() + "] " + method + " " + pathname + " 错误：" + errMsg(e));
        return send(res, Number(err.status) || 500, { error: errMsg(e) || "服务器内部错误", errors: err.errors });
    }
});
server.listen(PORT, HOST, () => {
    const addr = server.address();
    if (addr && typeof addr === "object")
        PORT = addr.port; // PORT=0 时回填系统分配的空闲端口
    // 主机启动顺序：listen -> 检查数据库 -> 迁移 -> API 就绪 -> 才广播
    HOST_HEALTH_STAGE = "db_migrating";
    HOST_HEALTH_STAGE = checkDatabaseReady();
    HOST_READY = HOST_HEALTH_STAGE === "ready";
    ensureDailySnapshot();
    /* 计数表自愈：崩溃/导入后按已发订单把计数推进到 max+1，保证不会重发单号 */
    reconcileOrderCounters().then(n => { if (n)
        console.log("[订单编号] 计数表自愈：修正 " + n + " 个计数桶"); })
        .catch(e => console.warn("[订单编号] 计数表自愈失败：" + errMsg(e)));
    setInterval(ensureDailySnapshot, 6 * 3600 * 1000).unref();
    if (HOST_READY)
        startDiscoveryResponder();
    else {
        console.warn("[发现] 数据库未就绪，暂不对外广播（客户端将看到「共享服务器正在启动」）");
        // 首次引导刚创建数据目录时，数据库可能在监听之后才就绪；轮询补开广播，避免永远不被发现
        const t = setInterval(() => {
            if (!HOST_READY) {
                HOST_HEALTH_STAGE = checkDatabaseReady();
                HOST_READY = HOST_HEALTH_STAGE === "ready";
            }
            if (HOST_READY && !DISCOVERY_STARTED) {
                startDiscoveryResponder();
                clearInterval(t);
            }
        }, 3000);
        t.unref();
    }
    const nets = require("os").networkInterfaces();
    const ips = [];
    Object.keys(nets).forEach(name => {
        (nets[name] || []).forEach((n) => {
            if (n.family === "IPv4" && !n.internal)
                ips.push(n.address);
        });
    });
    console.log("============================================================");
    console.log(" EMP · Enterprise Product Manager v" + APP_VERSION + " 已启动");
    console.log(" MIT Open Source License · Local-First Private Deployment");
    console.log(" 数据库标识：" + TABLE_ID);
    console.log(" 数据目录：" + DATA_DIR);
    console.log(" 本机访问：http://localhost:" + PORT);
    ips.forEach(ip => console.log(" 局域网访问：http://" + ip + ":" + PORT));
    console.log(" 局域网自动发现：UDP 端口 " + DISCOVERY_PORT + (HOST_READY ? " 已开启" : " 未开启（数据库未就绪）"));
    console.log(" 协议版本：" + LAN_PROTOCOL_VERSION + " · 实例 ID：" + ACTIVE_INSTANCE + " · 健康分级：" + hostHealthStage());
    console.log(" 按 Ctrl+C 停止服务");
    console.log("============================================================");
});
