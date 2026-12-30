# EMP 部署、迁移与多端打包指南

## 架构说明：服务端集中存储，客户端轻量直连

Enterprise Product Manager（EMP）采用「单中心服务端 + 多终端客户端」模式：
1. **服务端（仅需运行在 1 台共享主机 / NAS / 服务器上）**：保存所有产品数据、本地图片（`data/uploads/`）、账号权限、采购订货单与每日备份。
2. **多终端客户端（网页 / Windows / macOS / Android / iPhone PWA）**：自身不存数据库，通过局域网自动发现并直连服务端。

> **单机使用无需单独部署服务端**：桌面安装包（Windows `Setup.exe` / macOS `.dmg` / Linux `.deb`、`.AppImage`）已内置服务端，双击安装即可独立运行，数据保存在用户目录的 `EMP Data`；只有需要多人共享同一数据库时，才按下面的场景 1 搭建一台常开的共享主机。

> **下载安装即用、主路径零配置**：首次启动的分步引导页一次确定本机角色（本机模式 / 本机兼主机 / 专用无头主机 / 纯客户端），之后每次启动按已保存角色直接运行；普通员工不需要填写 IP、端口、数据库或配置文件，也不需要注册账号或云登录。完整协议、角色矩阵、状态机、错误分类与验收矩阵见 [`LAN-SHARING.md`](LAN-SHARING.md)。共享服务器 HTTP 端口由系统分配空闲端口，防火墙按程序放行。

---

## 场景 1：局域网无头共享主机（撤掉显示器、断电重启自动服务）

### Windows 共享主机
1. 在服务端主机安装 [Node.js LTS](https://nodejs.org/)。
2. 将 `EMP` 文件夹放在合适目录（如 `D:\EMP`）。
3. **右键以管理员身份运行** `install-windows-service.bat`，按提示确认数据目录（直接回车默认 `D:\EMP\data`）。
4. 脚本会自动注册系统级 `EMPServer` 开机自启动任务并放行 `TCP 8080` 与 `UDP 41234` 防火墙端口。开机通电无需登录桌面即可自动提供服务。

### macOS 共享主机
```bash
/bin/zsh install-autostart-mac.sh
# 如需卸载：/bin/zsh install-autostart-mac.sh uninstall
```

### 园区下班断电换 IP 怎么办？
- **桌面端与 Android / PDA**：内置 UDP `41234` 广播发现 + 实例 ID 缓存；即便主机每天重启换了内网 IP，客户端也会自动重新寻址连接。找不到主机时进入「等待共享服务器开机，自动重试中」，**不会弹红色技术报错、也不会自动变成本地主机**；网络隔离时可用二维码配对、稳定域名或管理员预置地址兜底。
- **AI Agent**：在「设置 → AI Agent 接入」下载 `emp-mcp-bridge.js` 使用桥接模式，同样自动寻找服务端最新 IP，无需每天修改配置文件。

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

## 场景 3：多系统客户端打包（电脑端 & 手机端）

### 方式 A：GitHub Actions 全平台自动出包（推荐）
项目已内置 [`.github/workflows/build-packages.yml`](../.github/workflows/build-packages.yml)，支持在 **Private（私有）或 Public（公开）仓库** 中一键构建全部桌面端与移动端安装包：
- **手动触发（开发验证）**：在 GitHub 仓库进入 **Actions → Build Multi-OS Installers → Run workflow**，构建完成后在产物列表下载；
- **正式交付（客户下载）**：从 **Releases** 页面下载对应平台的单个安装包，不需要下载源码 ZIP：
  - **Windows**：`EMP-<版本>-win-x64-Setup.exe`（NSIS 标准安装向导，自动创建桌面与开始菜单快捷方式，含卸载入口；数据外置在 `~/Documents/EMP Data`，覆盖安装与卸载均不删除数据）
  - **macOS**：`EMP-<版本>-mac-arm64.dmg`（Apple Silicon）、`EMP-<版本>-mac-x64.dmg`（Intel）
  - **Linux**：`EMP-<版本>-linux-x64.AppImage`、`EMP-<版本>-linux-x64.deb`
  - **Android**：`EMP-<版本>-android.apk`（可直接安装）
  - **PDA / 工业手持终端**：`EMP-<版本>-pda-universal.apk`（通用 Android PDA 包：扫码、物理按键、反馈与自检，详见 [`PDA.md`](PDA.md)）
  - **HUAWEI EMUI / HarmonyOS 2/3/4**：直接使用上面的 `EMP-<版本>-android.apk`
  - **HUAWEI HarmonyOS NEXT（纯血鸿蒙）**：`EMP-<版本>-harmonyos-project.zip`（完整 DevEco Studio 工程，导入后 Build Hap 生成 `.hap`；托管 CI 无鸿蒙 SDK 与签名材料，不能直接产出签名 HAP，详见 [`HARMONYOS.md`](HARMONYOS.md)）
  - **iOS**：`EMP-<版本>-ios-unsigned.ipa`（未签名包，可通过 AltStore/Sideloadly 签名安装或使用 Xcode 签名）
- **标签自动发布**：执行 `git tag vX.Y.Z && git push origin vX.Y.Z` 后自动创建 GitHub Release 并附带上述全部安装包。

### 方式 B：本地手动打包
#### 先从 TypeScript 源码生成运行产物
```bash
npm install
cd desktop-app && npm install --ignore-scripts   # 仅用于 Electron 类型声明
cd ..
npm run typecheck
npm run build     # 编译 server.ts -> server.js、src/app.ts -> index.html、desktop-app/*.ts -> *.js
```
> 直接运行/打包时使用的是已提交的编译产物（`server.js`、`index.html`、`desktop-app/*.js`），无需在客户机安装 TypeScript；修改 `.ts` 源码后需重新执行上述构建。

#### 桌面端（Electron · macOS / Windows / Linux）
```bash
cd desktop-app
npm install
npm start           # 本地调试预览
npm run dist:mac    # 输出 macOS .dmg（dist/ 目录）
npm run dist:win    # 输出 Windows NSIS Setup 安装程序
npm run dist:linux  # 输出 Linux .AppImage 与 .deb
```

#### 手机端（Capacitor Android / iOS）
- **Android `.apk`**：进入 `mobile-app/` 执行 `npm install && npm run sync:android`，随后在 `mobile-app/android/` 运行 `./gradlew assembleDebug`（或在 Android Studio 中构建）。
- **iOS `.ipa` / Xcode 工程**：在装有 Xcode 的 macOS 上进入 `mobile-app/` 执行 `npm install && npm run add:ios && npm run sync:ios`，再用 Xcode 打开 `mobile-app/ios/App` 签名打包。
- **iPhone 免签名快捷安装（PWA）**：iPhone Safari 打开 `http://<主机IP>:8080` → 底部分享按钮 →「添加到主屏幕」，即可进入全屏移动端工作台。

---

## 场景 4：网页端「下载客户端」（局域网离线可用）

登录页与系统内的「下载客户端」入口由服务端直接提供安装包，客户无需访问 GitHub、无需下载源码 ZIP：

1. 将各平台安装包（保持 Release 原名）放入外置数据目录下的 `client-packages/`：
   - `~/Documents/EMP Data/client-packages/`（macOS / Windows）
   - `~/EMP Data/client-packages/`（Linux）
   - 或由 `CLIENT_PACKAGES_DIR` 环境变量指定其他目录（如 NAS）
2. 支持的文件名后缀：`-win-x64-Setup.exe`、`-mac-arm64.dmg`、`-mac-x64.dmg`、`-linux-amd64.deb`、`-linux-x86_64.AppImage`、`-android.apk`；其他文件一律忽略，不对外暴露。
3. 网页端自动读取该目录，按访问设备推荐对应平台，显示版本号与文件大小，点击即下载；目录为空时提示联系管理员。
4. 仓库公开后，可另设 `CLIENT_DOWNLOAD_URL` 提供「打开官方下载页」备用入口；私有仓库阶段留空即可，不会发起任何外网请求。
