#!/bin/zsh
# EMP · Enterprise Product Manager 企业产品管理系统 —— macOS 开机自启动安装/卸载脚本
# 用法：
#   安装并立即启动：/bin/zsh install-autostart-mac.sh
#   卸载开机自启动：/bin/zsh install-autostart-mac.sh uninstall
set -euo pipefail

DIR="${0:A:h}"
LABEL="com.emp.server"
PLIST="$HOME/Library/LaunchAgents/${LABEL}.plist"
PORT="${PORT:-8080}"

if [[ "${1:-}" == "uninstall" ]]; then
  launchctl unload "$PLIST" 2>/dev/null || true
  rm -f "$PLIST"
  echo "已卸载 macOS 开机自启动（${LABEL}）"
  exit 0
fi

find_node() {
  if command -v node >/dev/null 2>&1; then command -v node; return 0; fi
  local p
  for p in \
    "/opt/homebrew/bin/node" \
    "/usr/local/bin/node" \
    "$HOME/.real/.bin/node/bin/node" \
    "$HOME/.volta/bin/node" \
    "$HOME"/.nvm/versions/node/*/bin/node(N); do
    if [[ -x "$p" ]]; then echo "$p"; return 0; fi
  done
  return 1
}

NODE_BIN="$(find_node || true)"
if [[ -z "$NODE_BIN" ]]; then
  echo "错误：未找到 Node.js，请先安装 Node.js（https://nodejs.org/）"
  exit 1
fi

mkdir -p "$HOME/Library/LaunchAgents" "$DIR/data"
cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${NODE_BIN}</string>
    <string>${DIR}/server.js</string>
  </array>
  <key>WorkingDirectory</key>
  <string>${DIR}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PORT</key>
    <string>${PORT}</string>
  </dict>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>${DIR}/data/server.log</string>
  <key>StandardErrorPath</key>
  <string>${DIR}/data/server.err.log</string>
</dict>
</plist>
EOF

launchctl unload "$PLIST" 2>/dev/null || true
launchctl load "$PLIST"
echo "已安装并启动 macOS 开机自启动服务（端口 ${PORT}）"
echo "使用 Node：${NODE_BIN}"
echo "日志文件：${DIR}/data/server.log"
echo "如需卸载：/bin/zsh install-autostart-mac.sh uninstall"
