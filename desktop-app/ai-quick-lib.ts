"use strict";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

export interface AiToolMeta { name: string; restart: string; }
export const AI_QUICK_TOOLS: Record<string, AiToolMeta> = {
  cursor: { name: "Cursor", restart: "重启 Cursor（或 Cmd/Ctrl+Shift+P → Reload Window）" },
  workbuddy: { name: "WorkBuddy", restart: "在插件 → MCP 服务器中点击「信任」或重启 WorkBuddy" },
  acciowork: { name: "AccioWork", restart: "重启 AccioWork，在「设置 → 工具与 MCP」里确认 openproductdb 已启用" },
  antigravity: { name: "Antigravity", restart: "回到 Antigravity 执行 Developer: Reload Window（或重启 Antigravity）" },
  trae: { name: "TRAE", restart: "重启 TRAE，或在「设置 → MCP」里刷新一下列表" },
  codebuddy: { name: "腾讯 CodeBuddy", restart: "回到「我的 MCP」点连接，或重启 CodeBuddy" },
  claude: { name: "Claude Desktop", restart: "完全退出并重新打开 Claude Desktop" },
  claudecode: { name: "Claude Code", restart: "重新打开终端运行 claude" },
  cline: { name: "Cline", restart: "重启 VS Code 或 Cline 面板" },
  gemini: { name: "Gemini CLI", restart: "重新打开终端运行 gemini" },
  windsurf: { name: "Windsurf", restart: "重启 Windsurf 并点插件列表刷新" },
  codex: { name: "Codex CLI", restart: "重新打开终端运行 codex" }
};

export function accioAccountDir(home?: string): string {
  const h = home || os.homedir();
  const root = path.join(h, ".accio");
  const accounts = path.join(root, "accounts");
  try {
    const cur = JSON.parse(fs.readFileSync(path.join(root, "state", "current-space.json"), "utf8")) as { accountId?: string; teamId?: string };
    if (cur && cur.accountId) {
      const id = cur.teamId ? (cur.accountId + "_" + cur.teamId) : String(cur.accountId);
      const dir = path.join(accounts, id);
      if (fs.existsSync(dir)) return dir;
    }
  } catch (e) {}
  try {
    const dirs = fs.readdirSync(accounts)
      .map(n => path.join(accounts, n))
      .filter(d => { try { return fs.statSync(d).isDirectory(); } catch (e) { return false; } });
    const mtime = (d: string) => { try { return fs.statSync(path.join(d, "mcp-servers")).mtimeMs; } catch (e) { return 0; } };
    dirs.sort((a, b) => mtime(b) - mtime(a));
    if (dirs.length) return dirs[0];
  } catch (e) {}
  return "";
}

export function accioConfigPath(home?: string): string {
  const h = home || os.homedir();
  const acct = accioAccountDir(h);
  return acct ? path.join(acct, "mcp-servers", "custom.json")
              : path.join(h, ".accio", "mcp-servers", "custom.json");
}

export function traeCandidateDirs(platform?: NodeJS.Platform, home?: string, appData?: string): string[] {
  const h = home || os.homedir();
  const p = platform || process.platform;
  const base = p === "darwin"
    ? path.join(h, "Library", "Application Support")
    : p === "win32"
      ? (appData || process.env.APPDATA || path.join(h, "AppData", "Roaming"))
      : path.join(h, ".config");
  return ["TRAE SOLO CN", "TRAE CN", "Trae CN", "TRAE", "Trae"].map(n => path.join(base, n));
}

export function traeConfigPath(platform?: NodeJS.Platform, home?: string, appData?: string): string {
  const dirs = traeCandidateDirs(platform, home, appData);
  const hit = dirs.find(d => fs.existsSync(d));
  return path.join(hit || dirs[0], "User", "mcp.json");
}

export function aiToolConfigPath(tool: string, platform?: NodeJS.Platform, home?: string, appData?: string): string {
  const h = home || os.homedir();
  const ad = appData || process.env.APPDATA || path.join(h, "AppData", "Roaming");
  const p = platform || process.platform;
  switch (tool) {
    case "cursor": return path.join(h, ".cursor", "mcp.json");
    case "workbuddy": return path.join(h, ".workbuddy", "mcp.json");
    case "acciowork": return accioConfigPath(h);
    case "antigravity": return path.join(h, ".gemini", "config", "mcp_config.json");
    case "trae": return traeConfigPath(p, h, ad);
    case "codebuddy": return path.join(h, ".codebuddy", "mcp.json");
    case "claude":
      return p === "darwin"
        ? path.join(h, "Library", "Application Support", "Claude", "claude_desktop_config.json")
        : p === "win32"
          ? path.join(ad, "Claude", "claude_desktop_config.json")
          : path.join(h, ".config", "Claude", "claude_desktop_config.json");
    case "claudecode": return path.join(h, ".claude.json");
    case "cline":
      return p === "darwin"
        ? path.join(h, "Library", "Application Support", "Code", "User", "globalStorage", "saoudrizwan.claude-dev", "settings", "cline_mcp_settings.json")
        : p === "win32"
          ? path.join(ad, "Code", "User", "globalStorage", "saoudrizwan.claude-dev", "settings", "cline_mcp_settings.json")
          : path.join(h, ".config", "Code", "User", "globalStorage", "saoudrizwan.claude-dev", "settings", "cline_mcp_settings.json");
    case "gemini": return path.join(h, ".gemini", "settings.json");
    case "windsurf": return path.join(h, ".codeium", "windsurf", "mcp_config.json");
    case "codex": return path.join(h, ".codex", "config.toml");
    default: return "";
  }
}

export function aiToolInstalled(tool: string, platform?: NodeJS.Platform, home?: string, appData?: string): boolean {
  const h = home || os.homedir();
  const p = platform || process.platform;
  const file = aiToolConfigPath(tool, p, h, appData);
  if (!file || fs.existsSync(file)) return !!file;
  if (tool === "trae") return traeCandidateDirs(p, h, appData).some(d => fs.existsSync(d));
  const dirs: Record<string, string[]> = {
    cursor: [".cursor"],
    workbuddy: [".workbuddy"],
    acciowork: [".accio"],
    antigravity: [".gemini/antigravity", ".gemini/config/mcp_config.json"],
    codebuddy: [".codebuddy"],
    claude: [p === "darwin" ? "Library/Application Support/Claude" : ".config/Claude"],
    claudecode: [".claude"],
    cline: [".cline"],
    gemini: [".gemini"],
    windsurf: [".codeium/windsurf", ".config/devin"],
    codex: [".codex"]
  };
  return (dirs[tool] || []).some(d => fs.existsSync(path.join(h, d)));
}

export function tomlQuote(s: unknown): string {
  return String(s || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

export function buildCodexEntry(cmd: string, bridgePath: string, apiKey: string): string {
  return "[mcp_servers.openproductdb]\n" +
    "command = \"" + tomlQuote(cmd) + "\"\n" +
    "args = [\"" + tomlQuote(bridgePath) + "\"]\n" +
    "env = { ELECTRON_RUN_AS_NODE = \"1\", OPDB_API_KEY = \"" + tomlQuote(apiKey) + "\" }\n";
}

export function mergeCodexToml(raw: unknown, entry: string): string {
  const src = String(raw || "");
  const sec = /\[mcp_servers\.openproductdb\]([\s\S]*?)(?=\n\[|\s*$)/;
  return sec.test(src)
    ? src.replace(sec, entry.trimEnd() + "\n")
    : src.replace(/\s*$/, "") + "\n\n" + entry.trimEnd() + "\n";
}

export function mergeMcpJson(raw: unknown, entry: Record<string, unknown>): string {
  let obj: Record<string, unknown> = {};
  try { obj = (JSON.parse(String(raw || "")) as Record<string, unknown>) || {}; } catch (e) { obj = {}; }
  if (!obj.mcpServers || typeof obj.mcpServers !== "object" || Array.isArray(obj.mcpServers)) obj.mcpServers = {};
  (obj.mcpServers as Record<string, unknown>).openproductdb = entry;
  return JSON.stringify(obj, null, 2) + "\n";
}

export function buildAccioEntry(cmd: string, bridgePath: string, apiKey: string): Record<string, unknown> {
  return {
    type: "local",
    enabled: true,
    timeout: 120000,
    register_mode: "gateway",
    command: [cmd],
    args: [bridgePath],
    environment: { ELECTRON_RUN_AS_NODE: "1", OPDB_API_KEY: apiKey },
    transport: "stdio"
  };
}

export function mergeAccioJson(raw: unknown, entry: Record<string, unknown>): string {
  let obj: Record<string, unknown> = {};
  try { obj = (JSON.parse(String(raw || "")) as Record<string, unknown>) || {}; } catch (e) { obj = {}; }
  if (!obj.servers || typeof obj.servers !== "object" || Array.isArray(obj.servers)) obj.servers = {};
  (obj.servers as Record<string, unknown>).openproductdb = entry;
  return JSON.stringify(obj, null, 2) + "\n";
}

export function writeConfigAtomic(file: string, content: string): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (fs.existsSync(file)) {
    fs.copyFileSync(file, file + ".opdb-backup-" + Date.now());
  }
  const tmp = file + ".tmp-" + Date.now() + "-" + process.pid;
  fs.writeFileSync(tmp, content, "utf8");
  fs.renameSync(tmp, file);
}
