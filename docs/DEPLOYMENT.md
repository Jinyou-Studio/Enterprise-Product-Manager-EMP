# OpenProductDB 部署、迁移与多端打包指南

## 架构说明：服务端集中存储，客户端轻量直连

OpenProductDB 采用「单中心服务端 + 多终端客户端」模式：
1. **服务端（仅需运行在 1 台共享主机 / NAS / 服务器上）**：保存所有产品数据、本地图片（`data/uploads/`）、账号权限、采购订货单与每日备份。
2. **多终端客户端（网页 / Windows / macOS / Android / iPhone PWA）**：自身不存数据库，通过局域网自动发现并直连服务端。

---

## 场景 1：局域网无头共享主机（撤掉显示器、断电重启自动服务）

### Windows 共享主机
1. 在服务端主机安装 [Node.js LTS](https://nodejs.org/)。
2. 将 `OpenProductDB` 文件夹放在合适目录（如 `D:\OpenProductDB`）。
3. **右键以管理员身份运行** `install-windows-service.bat`，按提示确认数据目录（直接回车默认 `D:\OpenProductDB\data`）。
4. 脚本会自动注册系统级 `OpenProductDBServer` 开机自启动任务并放行 `TCP 8080` 与 `UDP 41234` 防火墙端口。开机通电无需登录桌面即可自动提供服务。

### macOS 共享主机
```bash
/bin/zsh install-autostart-mac.sh
# 如需卸载：/bin/zsh install-autostart-mac.sh uninstall
```

### 园区下班断电换 IP 怎么办？
- **桌面端与 Android App**：内置 UDP `41234` 广播发现；即使主机每天重启换了内网 IP，客户端也会自动重新寻址连接。
- **AI Agent**：在「设置 → AI Agent 接入」下载 `opdb-mcp-bridge.js` 使用桥接模式，同样自动寻找服务端最新 IP，无需每天修改配置文件。

---

## 场景 2：更换主机 / 迁移至大容量硬盘或 NAS

### 方式 A：Web 设置在线迁移（推荐）
管理员登录后进入 **「设置 → 数据备份与迁移」**，填写目标磁盘或已挂载 NAS 路径并点击 **「迁移并应用」**：
- 目标目录为空：服务端会自动复制现有数据库与全部图片后实时切换；
- 目标目录已有历史库：直接热切换读取，不覆盖原有数据。

### 方式 B：整目录冷迁移
1. 停止旧主机上的 `server.js` 服务。
2. 将 `data/` 完整拷贝到新主机或 Docker 挂载卷目录。
3. 在新主机启动 `server.js` 或 `docker compose up -d` 即可恢复全部账号与产品数据。

---

## 场景 3：客户端打包（桌面端 & 手机端）

### 桌面端（Electron · macOS / Windows）
```bash
cd desktop-app
npm install
npm start           # 本地调试预览
npm run dist:mac    # 输出 macOS .dmg（dist/ 目录）
npm run dist:win    # 在 Windows 下运行打包 .exe 安装包
```

### 手机端（Capacitor Android / iPhone PWA）
- **Android `.apk`**：进入 `mobile-app/` 执行 `npm install && npm run sync`，随后在 Android Studio 中打开 `mobile-app/android/` 构建 APK（或命令行运行 `./gradlew assembleDebug`）。
- **iPhone 独立应用**：iPhone Safari 打开 `http://<主机IP>:8080` → 底部分享按钮 →「添加到主屏幕」，打开后即进入全屏移动端工作台。
