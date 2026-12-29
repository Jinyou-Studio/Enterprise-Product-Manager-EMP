#!/bin/zsh
# EMP · Enterprise Product Manager 企业产品管理系统 局域网共享服务器
# 用法：/bin/zsh start.sh        （默认 8080）
#       PORT=9000 /bin/zsh start.sh
set -euo pipefail
DIR="${0:A:h}"
export PORT="${PORT:-8080}"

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

cd "$DIR"
exec "$NODE_BIN" "$DIR/server.js"
