"use strict";
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("OPDB_HOST", {
  getStatus: () => ipcRenderer.invoke("desktop:host-status"),
  refreshCode: () => ipcRenderer.invoke("desktop:host-refresh-code"),
  resetAdminPassword: password => ipcRenderer.invoke("desktop:host-reset-admin-password", password),
  toggleAutostart: enabled => ipcRenderer.invoke("desktop:host-toggle-autostart", enabled),
  openData: () => ipcRenderer.invoke("desktop:host-open-data"),
  copyText: text => ipcRenderer.invoke("desktop:host-copy-text", text)
});
