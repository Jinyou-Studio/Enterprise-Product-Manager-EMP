import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("OPDB_HOST", {
  getStatus: (): Promise<Record<string, unknown>> => ipcRenderer.invoke("desktop:host-status"),
  refreshCode: (): Promise<unknown> => ipcRenderer.invoke("desktop:host-refresh-code"),
  resetAdminPassword: (password: string): Promise<unknown> => ipcRenderer.invoke("desktop:host-reset-admin-password", password),
  toggleAutostart: (enabled: boolean): Promise<unknown> => ipcRenderer.invoke("desktop:host-toggle-autostart", enabled),
  openData: (): Promise<unknown> => ipcRenderer.invoke("desktop:host-open-data"),
  copyText: (text: string): Promise<unknown> => ipcRenderer.invoke("desktop:host-copy-text", text)
});
