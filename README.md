# OpenProductDB

**开源私有化企业产品数据库、多 SKU 规格、采购订货与仓库条码管理系统**

OpenProductDB 是一套零第三方服务端依赖的全栈轻量企业级 PIM + WMS 工具：把企业产品主数据、多 SKU 变体、图片本地化资产、供应商、采购订货单、周期对账、条码打印与扫码出入库集中运行在企业自己的电脑、NAS 或云主机上，并通过内置 **MCP / OpenAPI** 接口原生对接各类 AI Agent 协同工作。桌面安装包已内置服务端、前端页面与开源字体，客户无需安装 Node.js，也无需下载源码。

---

## 核心特性

- **零外部依赖服务端**：纯 Node.js 原生模块实现 HTTP、SSE 局域网实时同步、UDP 41234 自动发现与每日增量备份。
- **多 SKU 规格矩阵与图片本地化**：支持按「货号 + SKU」管理多规格价格/库存，本地上传与外链图片自动落地保存至 `data/uploads/`，永不失效。
- **可配置企业抬头**：在「设置 → 企业信息」配置企业名称、地址、联系人与仓库收货信息，实时联动 A4 采购订货单 PDF 与月结/季结对账单。
- **全能条码与扫码出入库**：内置条码生成与主流标签尺寸打印（含 `60x60`、`60x30`、`70x20`、`70x40` 等），支持扫码枪与移动端扫码入/出库。
- **细粒度 RBAC 权限体系**：内置管理员、主管、业务员、仓管、收货员、发货员角色，支持管理员按企业分工自定义岗位权限；支持首次唯一管理员注册。
- **局域网断电换 IP 无感重连**：桌面客户端（Electron）与安卓客户端（Capacitor）内置 UDP `41234` 广播发现与网段探测，断电重启换 IP 后自动重连。
- **AI Agent 原生接入（MCP + OpenAPI）**：管理员可为员工签发 `sk_opdb_...` 密钥（权限实时跟随员工角色，操作独立留痕），配套防换 IP 本地桥接器 `opdb-mcp-bridge.js`，支持 Antigravity、WorkBuddy、AccioWork、Codex、Claude、TRAE 等接入。

---

## 快速开始

### 方式一：安装桌面客户端（推荐，开箱即用）

从 [Releases](https://github.com/Jinyou-Studio/OpenProductDB/releases) 下载对应系统的**单个安装包**即可，无需下载源码 ZIP：

- **Windows**：`OpenProductDB-<版本>-win-x64-Setup.exe`（NSIS 安装向导，自动创建桌面与开始菜单快捷方式，含卸载入口）
- **macOS**：`OpenProductDB-<版本>-mac-arm64.dmg`（Apple Silicon）/ `OpenProductDB-<版本>-mac-x64.dmg`（Intel）
- **Linux**：`OpenProductDB-<版本>-linux-x64.deb` 或 `OpenProductDB-<版本>-linux-x64.AppImage`

客户端已内置服务端与全部前端资源，双击安装后自动启动并进入登录页；首次进入点击 **「注册管理员账号」** 完成初始化建账。

数据默认存放在程序目录之外的 `~/Documents/OpenProductDB Data`（Linux 为 `~/OpenProductDB Data`），包含数据库、上传图片、备份与 `storage-config.json`。**覆盖安装与卸载都不会删除客户数据**，升级只需下载新安装包再装一次；需要指向 NAS / 外接硬盘时，在「设置 → 数据备份与迁移」中在线切换即可。

### 方式二：源码 / Docker 部署（自建共享服务端，需 Node.js 18 / 20+）

```bash
# macOS / Linux
/bin/zsh start.sh

# 或直接运行
node server.js
```

Windows 可直接双击 `start.bat`，或右键以管理员身份运行 `install-windows-service.bat` 安装无头开机自启动服务。

启动后浏览器访问：`http://127.0.0.1:8080`
- 首次进入系统时，点击登录页 **「注册管理员账号」** 完成初始化建账；后续由管理员在「账号与权限」中统一开通员工账号。
- 源码模式下数据默认保存在仓库根目录的 `data/`，可在「设置 → 数据备份与迁移」中切换至外接硬盘或 NAS；桌面客户端模式使用上面外置的 `~/Documents/OpenProductDB Data`。

### Docker / NAS 部署

```bash
docker compose up -d
```

服务端口：`8080/tcp`（Web/API/MCP）、`41234/udp`（局域网客户端自动发现）。数据卷挂载在 `./data:/data`。

---

## 目录结构

```text
OpenProductDB/
├── server.ts                  # 零依赖 Node.js 主服务端 TypeScript 源码（HTTP + SSE + MCP + UDP 发现）
├── server.js                  # 编译产物（零外部依赖运行入口）
├── index.html                 # 构建产物（单页前端应用，内置品牌资源）
├── src/index_template.html    # 前端 HTML/CSS 模板
├── src/app.ts                 # 前端 TypeScript 源码
├── scripts/assemble.py        # 编译前端 TypeScript 并打包 index.html + JS 语法校验
├── tsconfig.json / tsconfig.frontend.json / desktop-app/tsconfig.json
├── desktop-app/               # Electron 桌面客户端（macOS .dmg / Windows Setup.exe / Linux .deb & AppImage）
├── mobile-app/                # Capacitor Android 扫码客户端 & iOS PWA 入口
├── examples/                  # 示例产品导入 CSV 模板
├── docs/DEPLOYMENT.md         # 无头服务器、迁移与多端打包详解
├── Dockerfile & docker-compose.yml
├── fonts/                     # SIL OFL 1.1 开源可商用字体子集与授权文件
└── LICENSE                    # MIT Open Source License
```

---

## 二次开发与多端构建

- **TypeScript 类型检查与完整构建**（修改 `.ts` 源码后执行）：
  ```bash
  npm install
  cd desktop-app && npm install --ignore-scripts   # 提供 Electron 类型声明
  cd ..
  npm run typecheck
  npm run build                                     # 生成 server.js、index.html、desktop-app/*.js
  ```
- **仅重新编译前端页面**：修改 `src/index_template.html`、`src/app.ts` 或替换图标后运行：
  ```bash
  python3 scripts/assemble.py
  ```
- **打包桌面端（`desktop-app/`）**：
  ```bash
  cd desktop-app && npm install && npm run dist:mac   # 或 npm run dist:win
  ```
- **构建手机端（`mobile-app/`）**：
  详见 [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)。

---

## 开源协议

基于 [MIT License](LICENSE) 开源。

### 字体授权

本项目全部使用开源可商用字体，不依赖、不打包任何商业或系统专有字体：

| 字体 | 用途 | 授权 |
| --- | --- | --- |
| Noto Sans SC | 界面与打印默认字体 | SIL Open Font License 1.1 |
| Noto Serif SC | 经典打印模板衬线字体 | SIL Open Font License 1.1 |
| Noto Sans Mono | 代码 / 密钥 / 路径等等宽场景 | SIL Open Font License 1.1 |

字体子集文件位于 `fonts/`，完整授权文本见 [fonts/OFL.txt](fonts/OFL.txt)。
