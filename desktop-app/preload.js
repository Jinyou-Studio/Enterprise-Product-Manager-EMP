"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
let cachedCfg = { serverUrl: "", language: "zh-CN", darkTitleBar: false, preferLocal: false, projectId: "", shareLan: false, role: "", setupCompleted: false, lastHostInstanceId: "", lockedInstanceId: "", pinnedHostUrl: "", dataDir: "" };
electron_1.ipcRenderer.invoke("desktop:get-config").then((c) => { cachedCfg = c || cachedCfg; }).catch(() => { });
electron_1.contextBridge.exposeInMainWorld("EMP_DESKTOP", {
    platform: process.platform,
    execPath: process.execPath,
    mode: "client",
    get hostUrl() { return cachedCfg.serverUrl || ""; },
    getConfig: () => electron_1.ipcRenderer.invoke("desktop:get-config"),
    saveConfig: (cfg) => electron_1.ipcRenderer.invoke("desktop:save-config", cfg),
    openModeDialog: () => electron_1.ipcRenderer.invoke("desktop:open-mode-dialog"),
    getLanState: () => electron_1.ipcRenderer.invoke("desktop:get-lan-state"),
    lanSelfCheck: () => electron_1.ipcRenderer.invoke("desktop:lan-self-check"),
    lanDiscover: () => electron_1.ipcRenderer.invoke("desktop:lan-discover"),
    finishSetup: (opts) => electron_1.ipcRenderer.invoke("desktop:finish-setup", opts),
    lanPickHost: (url) => electron_1.ipcRenderer.invoke("desktop:lan-pick-host", url),
    lanDiagnostics: () => electron_1.ipcRenderer.invoke("desktop:lan-diagnostics"),
    lanValidateDataDir: (dir) => electron_1.ipcRenderer.invoke("desktop:lan-validate-data-dir", dir),
    onLanState: (cb) => {
        if (typeof cb !== "function")
            return () => { };
        const listener = (_ev, ev) => cb(ev);
        electron_1.ipcRenderer.on("desktop:lan-state", listener);
        return () => electron_1.ipcRenderer.removeListener("desktop:lan-state", listener);
    },
    discoverHosts: () => electron_1.ipcRenderer.invoke("desktop:discover-hosts"),
    localBindHost: () => electron_1.ipcRenderer.invoke("desktop:host-local-bind"),
    setShareLan: (enabled) => electron_1.ipcRenderer.invoke("desktop:set-share-lan", enabled),
    copyText: (text) => electron_1.ipcRenderer.invoke("desktop:host-copy-text", text),
    getAiKey: () => electron_1.ipcRenderer.invoke("desktop:get-ai-key"),
    saveAiKey: (key) => electron_1.ipcRenderer.invoke("desktop:save-ai-key", key),
    aiQuickTools: () => electron_1.ipcRenderer.invoke("desktop:ai-quick-tools"),
    aiQuickSetup: (opts) => electron_1.ipcRenderer.invoke("desktop:ai-quick-setup", opts),
    pickDataDir: (curPath) => electron_1.ipcRenderer.invoke("desktop:pick-data-dir", curPath),
    openLocalPath: (dirPath) => electron_1.ipcRenderer.invoke("desktop:open-local-path", dirPath),
    getUpdateConfig: () => electron_1.ipcRenderer.invoke("desktop:get-update-config"),
    onServerStatus: (cb) => {
        if (typeof cb !== "function")
            return () => { };
        const listener = (_ev, status) => cb(status);
        electron_1.ipcRenderer.on("desktop:server-status", listener);
        return () => electron_1.ipcRenderer.removeListener("desktop:server-status", listener);
    },
    setLanguage: (lang) => electron_1.ipcRenderer.invoke("desktop:set-language", lang),
    setTitleBarTheme: (dark) => electron_1.ipcRenderer.invoke("desktop:set-titlebar-theme", { dark: !!dark }),
    winControl: (action) => electron_1.ipcRenderer.invoke("desktop:win-control", action),
    getWinState: () => electron_1.ipcRenderer.invoke("desktop:win-state"),
    onWinState: (cb) => {
        if (typeof cb !== "function")
            return () => { };
        const listener = (_ev, st) => cb(st);
        electron_1.ipcRenderer.on("desktop:win-state", listener);
        return () => electron_1.ipcRenderer.removeListener("desktop:win-state", listener);
    }
});
