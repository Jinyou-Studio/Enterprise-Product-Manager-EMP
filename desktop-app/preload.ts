import { contextBridge, ipcRenderer, IpcRendererEvent } from "electron";

interface DesktopConfig {
  serverUrl: string;
  language: string;
  darkTitleBar: boolean;
  preferLocal: boolean;
  projectId: string;
  shareLan: boolean;
  role: string; setupCompleted: boolean;
  lastHostInstanceId: string; lockedInstanceId: string;
  pinnedHostUrl: string; dataDir: string;
  [key: string]: unknown;
}
interface ServerStatusEvent { mode: string; url: string; }
interface LanStateEvent { state: string; code: string; category: string; title: string; detail: string; candidates?: unknown[]; instanceId?: string; url?: string; }
interface WinStateEvent { maximized: boolean; }
interface QuickSetupOptions { [key: string]: unknown; }

let cachedCfg: DesktopConfig = { serverUrl: "", language: "zh-CN", darkTitleBar: false, preferLocal: false, projectId: "", shareLan: false, role: "", setupCompleted: false, lastHostInstanceId: "", lockedInstanceId: "", pinnedHostUrl: "", dataDir: "" };
ipcRenderer.invoke("desktop:get-config").then((c: DesktopConfig) => { cachedCfg = c || cachedCfg; }).catch(() => {});

contextBridge.exposeInMainWorld("EMP_DESKTOP", {
  platform: process.platform,
  execPath: process.execPath,
  mode: "client",
  get hostUrl() { return cachedCfg.serverUrl || ""; },
  getConfig: (): Promise<DesktopConfig> => ipcRenderer.invoke("desktop:get-config"),
  saveConfig: (cfg: Partial<DesktopConfig>): Promise<unknown> => ipcRenderer.invoke("desktop:save-config", cfg),
  openModeDialog: (): Promise<unknown> => ipcRenderer.invoke("desktop:open-mode-dialog"),
  getLanState: (): Promise<LanStateEvent> => ipcRenderer.invoke("desktop:get-lan-state"),
  lanSelfCheck: (): Promise<unknown> => ipcRenderer.invoke("desktop:lan-self-check"),
  lanDiscover: (): Promise<unknown[]> => ipcRenderer.invoke("desktop:lan-discover"),
  finishSetup: (opts: Record<string, unknown>): Promise<unknown> => ipcRenderer.invoke("desktop:finish-setup", opts),
  lanPickHost: (url: string): Promise<unknown> => ipcRenderer.invoke("desktop:lan-pick-host", url),
  lanDiagnostics: (): Promise<unknown> => ipcRenderer.invoke("desktop:lan-diagnostics"),
  lanValidateDataDir: (dir: string): Promise<{ ok: boolean; message: string; freeMB?: number }> => ipcRenderer.invoke("desktop:lan-validate-data-dir", dir),
  onLanState: (cb: (ev: LanStateEvent) => void): (() => void) => {
    if (typeof cb !== "function") return () => {};
    const listener = (_ev: IpcRendererEvent, ev: LanStateEvent) => cb(ev);
    ipcRenderer.on("desktop:lan-state", listener);
    return () => ipcRenderer.removeListener("desktop:lan-state", listener);
  },
  discoverHosts: (): Promise<Array<{ url: string; hostname?: string; ip?: string }>> => ipcRenderer.invoke("desktop:discover-hosts"),
  localBindHost: (): Promise<unknown> => ipcRenderer.invoke("desktop:host-local-bind"),
  setShareLan: (enabled: boolean): Promise<unknown> => ipcRenderer.invoke("desktop:set-share-lan", enabled),
  copyText: (text: string): Promise<unknown> => ipcRenderer.invoke("desktop:host-copy-text", text),
  getAiKey: (): Promise<string> => ipcRenderer.invoke("desktop:get-ai-key"),
  saveAiKey: (key: string): Promise<unknown> => ipcRenderer.invoke("desktop:save-ai-key", key),
  aiQuickTools: (): Promise<unknown> => ipcRenderer.invoke("desktop:ai-quick-tools"),
  aiQuickSetup: (opts: QuickSetupOptions): Promise<unknown> => ipcRenderer.invoke("desktop:ai-quick-setup", opts),
  pickDataDir: (curPath: string): Promise<{ canceled?: boolean; path?: string }> => ipcRenderer.invoke("desktop:pick-data-dir", curPath),
  openLocalPath: (dirPath: string): Promise<unknown> => ipcRenderer.invoke("desktop:open-local-path", dirPath),
  getUpdateConfig: (): Promise<unknown> => ipcRenderer.invoke("desktop:get-update-config"),
  onServerStatus: (cb: (status: ServerStatusEvent) => void): (() => void) => {
    if (typeof cb !== "function") return () => {};
    const listener = (_ev: IpcRendererEvent, status: ServerStatusEvent) => cb(status);
    ipcRenderer.on("desktop:server-status", listener);
    return () => ipcRenderer.removeListener("desktop:server-status", listener);
  },
  setLanguage: (lang: string): Promise<string> => ipcRenderer.invoke("desktop:set-language", lang),
  setTitleBarTheme: (dark: boolean): Promise<boolean> => ipcRenderer.invoke("desktop:set-titlebar-theme", { dark: !!dark }),
  winControl: (action: "minimize" | "maximize" | "close" | string): Promise<{ ok: boolean; maximized: boolean }> => ipcRenderer.invoke("desktop:win-control", action),
  getWinState: (): Promise<WinStateEvent> => ipcRenderer.invoke("desktop:win-state"),
  onWinState: (cb: (st: WinStateEvent) => void): (() => void) => {
    if (typeof cb !== "function") return () => {};
    const listener = (_ev: IpcRendererEvent, st: WinStateEvent) => cb(st);
    ipcRenderer.on("desktop:win-state", listener);
    return () => ipcRenderer.removeListener("desktop:win-state", listener);
  }
});
