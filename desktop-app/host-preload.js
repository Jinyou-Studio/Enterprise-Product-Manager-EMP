"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld("OPDB_HOST", {
    getStatus: () => electron_1.ipcRenderer.invoke("desktop:host-status"),
    refreshCode: () => electron_1.ipcRenderer.invoke("desktop:host-refresh-code"),
    resetAdminPassword: (password) => electron_1.ipcRenderer.invoke("desktop:host-reset-admin-password", password),
    toggleAutostart: (enabled) => electron_1.ipcRenderer.invoke("desktop:host-toggle-autostart", enabled),
    openData: () => electron_1.ipcRenderer.invoke("desktop:host-open-data"),
    copyText: (text) => electron_1.ipcRenderer.invoke("desktop:host-copy-text", text)
});
