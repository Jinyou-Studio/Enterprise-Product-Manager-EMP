"use strict";
const { contextBridge, ipcRenderer } = require("electron");

let cachedCfg = { serverUrl: "" };
ipcRenderer.invoke("desktop:get-config").then(c => { cachedCfg = c || cachedCfg; }).catch(() => {});

contextBridge.exposeInMainWorld("OPDB_DESKTOP", {
  platform: process.platform,
  execPath: process.execPath,
  mode: "client",
  get hostUrl() { return cachedCfg.serverUrl || ""; },
  getConfig: () => ipcRenderer.invoke("desktop:get-config"),
  saveConfig: cfg => ipcRenderer.invoke("desktop:save-config", cfg),
  openModeDialog: () => ipcRenderer.invoke("desktop:open-mode-dialog"),
  discoverHosts: () => ipcRenderer.invoke("desktop:discover-hosts"),
  localBindHost: () => ipcRenderer.invoke("desktop:host-local-bind"),
  setShareLan: enabled => ipcRenderer.invoke("desktop:set-share-lan", enabled),
  copyText: text => ipcRenderer.invoke("desktop:host-copy-text", text),
  getAiKey: () => ipcRenderer.invoke("desktop:get-ai-key"),
  saveAiKey: key => ipcRenderer.invoke("desktop:save-ai-key", key),
  aiQuickTools: () => ipcRenderer.invoke("desktop:ai-quick-tools"),
  aiQuickSetup: opts => ipcRenderer.invoke("desktop:ai-quick-setup", opts),
  pickDataDir: curPath => ipcRenderer.invoke("desktop:pick-data-dir", curPath),
  openLocalPath: dirPath => ipcRenderer.invoke("desktop:open-local-path", dirPath),
  getUpdateConfig: () => ipcRenderer.invoke("desktop:get-update-config"),
  onServerStatus: cb => {
    if (typeof cb !== "function") return () => {};
    const listener = (_ev, status) => cb(status);
    ipcRenderer.on("desktop:server-status", listener);
    return () => ipcRenderer.removeListener("desktop:server-status", listener);
  },
  setLanguage: lang => ipcRenderer.invoke("desktop:set-language", lang),
  setTitleBarTheme: dark => ipcRenderer.invoke("desktop:set-titlebar-theme", { dark: !!dark }),
  winControl: action => ipcRenderer.invoke("desktop:win-control", action),
  getWinState: () => ipcRenderer.invoke("desktop:win-state"),
  onWinState: cb => {
    if (typeof cb !== "function") return () => {};
    const listener = (_ev, st) => cb(st);
    ipcRenderer.on("desktop:win-state", listener);
    return () => ipcRenderer.removeListener("desktop:win-state", listener);
  }
});
