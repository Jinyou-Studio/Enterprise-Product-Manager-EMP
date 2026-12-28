#!/usr/bin/env bash
# OpenProductDB 服务器一键安装脚本（Linux / macOS 均可，Linux 自动配置 systemd 开机自启）
# 用法：sudo bash install.sh [端口，默认 8080] [数据目录，默认 /var/lib/openproductdb]
set -euo pipefail

PORT="${1:-8080}"
DATA_DIR="${2:-/var/lib/openproductdb}"
INSTALL_DIR="/opt/openproductdb"
SERVICE_NAME="openproductdb"
SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "============================================================"
echo " OpenProductDB 服务器一键安装"
echo "============================================================"

if [ "$(id -u)" -ne 0 ]; then
  echo "请以管理员权限运行：sudo bash install.sh" >&2
  exit 1
fi

if [ ! -f "$SRC_DIR/server.js" ]; then
  echo "未找到 server.js，请先解压完整部署包后运行 install.sh" >&2
  exit 1
fi

# 1. 安装 Node.js（已有 >= 18 则跳过）
if ! command -v node >/dev/null 2>&1 || [ "$(node -p 'parseInt(process.versions.node,10)' 2>/dev/null || echo 0)" -lt 18 ]; then
  echo "[1/5] 安装 Node.js 20 LTS ..."
  if command -v apt-get >/dev/null 2>&1; then
    apt-get update -qq
    apt-get install -y -qq curl ca-certificates gnupg
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y -qq nodejs
  elif command -v yum >/dev/null 2>&1; then
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
    yum install -y nodejs
  elif command -v dnf >/dev/null 2>&1; then
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
    dnf install -y nodejs
  else
    echo "无法自动安装 Node.js，请手动安装 Node.js 18+ 后重试" >&2
    exit 1
  fi
else
  echo "[1/5] Node.js 已就绪：$(node -v)"
fi

# 2. 复制程序文件
echo "[2/5] 安装程序到 $INSTALL_DIR ..."
mkdir -p "$INSTALL_DIR" "$DATA_DIR"
cp -f "$SRC_DIR/server.js" "$SRC_DIR/VERSION" "$SRC_DIR/index.html" "$INSTALL_DIR/"
if [ -d "$SRC_DIR/assets" ]; then
  rm -rf "$INSTALL_DIR/assets"
  cp -R "$SRC_DIR/assets" "$INSTALL_DIR/assets"
fi
if [ -d "$SRC_DIR/deploy" ]; then
  rm -rf "$INSTALL_DIR/deploy"
  cp -R "$SRC_DIR/deploy" "$INSTALL_DIR/deploy"
fi

# 3. 配置 systemd 开机自启（无 systemd 环境则退化为后台常驻）
echo "[3/5] 配置开机自启 ..."
if command -v systemctl >/dev/null 2>&1 && [ -d /run/systemd/system ]; then
  cat > "/etc/systemd/system/${SERVICE_NAME}.service" <<EOF
[Unit]
Description=OpenProductDB Server
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
WorkingDirectory=$INSTALL_DIR
Environment=PORT=$PORT
Environment=HOST=0.0.0.0
Environment=DATA_DIR=$DATA_DIR
ExecStart=$(command -v node) $INSTALL_DIR/server.js
Restart=always
RestartSec=3
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
EOF
  systemctl daemon-reload
  systemctl enable "$SERVICE_NAME" >/dev/null 2>&1 || true
  systemctl restart "$SERVICE_NAME"
  sleep 2
  systemctl --no-pager status "$SERVICE_NAME" | head -8 || true
else
  echo "未检测到 systemd，使用 nohup 后台运行（重启后需再次执行本脚本）"
  pkill -f "$INSTALL_DIR/server.js" 2>/dev/null || true
  PORT="$PORT" HOST="0.0.0.0" DATA_DIR="$DATA_DIR" nohup node "$INSTALL_DIR/server.js" > "$DATA_DIR/opdb-server.log" 2>&1 &
fi

# 4. 开放防火墙端口（如已启用）
echo "[4/5] 检查防火墙 ..."
if command -v ufw >/dev/null 2>&1 && ufw status 2>/dev/null | grep -q "^Status: active"; then
  ufw allow "$PORT/tcp" >/dev/null 2>&1 || true
  echo "已通过 ufw 放行端口 $PORT"
elif command -v firewall-cmd >/dev/null 2>&1 && firewall-cmd --state 2>/dev/null | grep -q running; then
  firewall-cmd --permanent --add-port="$PORT/tcp" >/dev/null 2>&1 || true
  firewall-cmd --reload >/dev/null 2>&1 || true
  echo "已通过 firewalld 放行端口 $PORT"
fi

# 5. 等待服务就绪并打印加入信息
echo "[5/5] 等待服务启动 ..."
for _ in $(seq 1 30); do
  if curl -fsS -m 1 "http://127.0.0.1:$PORT/api/health" >/dev/null 2>&1; then break; fi
  sleep 1
done

LAN_IP="$(hostname -I 2>/dev/null | awk '{print $1}' || true)"
[ -z "$LAN_IP" ] && LAN_IP="$(ip -4 addr show scope global 2>/dev/null | grep -oP '(?<=inet\s)\d+(\.\d+){3}' | head -1 || echo '服务器IP')"

echo ""
echo "============================================================"
echo " 安装完成"
echo "------------------------------------------------------------"
echo " 员工连接地址：http://${LAN_IP}:${PORT}"
echo " 数据目录：${DATA_DIR}"
echo " 程序目录：${INSTALL_DIR}"
echo ""
node -e '
const http=require("http");
http.get("http://127.0.0.1:'"$PORT"'/api/host/pair-code",r=>{
  let s="";r.on("data",c=>s+=c);r.on("end",()=>{
    try{const d=JSON.parse(s);
      if(d.paired){console.log("状态：已完成老板配对，员工可直接连接");}
      else if(d.code){console.log("一次性加入码："+d.code.slice(0,3)+" "+d.code.slice(3)+"（15 分钟有效，一次性）");
        console.log("请复制下面整段发给老板，粘贴到客户端向导即可：");
        console.log("员工连接地址："+d.lanUrl+"\n一次性加入码："+d.code.slice(0,3)+" "+d.code.slice(3));}
      else{console.log("加入码读取异常，请检查服务状态");}
    }catch(e){}
  });
}).on("error",()=>{});
'
echo "------------------------------------------------------------"
echo " 公网部署请务必配置防火墙白名单或 HTTPS，详见 deploy/README-IT.md"
echo "============================================================"
