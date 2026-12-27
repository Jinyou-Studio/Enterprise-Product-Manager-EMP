# OpenProductDB

**开源私有化企业产品数据库、多 SKU 规格、采购订货与仓库条码管理系统**

OpenProductDB 是一套零第三方服务端依赖（仅需 Node.js）的全栈轻量企业级 PIM + WMS 工具：把企业产品主数据、多 SKU 变体、图片本地化资产、供应商、采购订货单、周期对账、条码打印与扫码出入库集中运行在企业自己的电脑、NAS 或云主机上，并通过内置 **MCP / OpenAPI** 接口原生对接各类 AI Agent 协同工作。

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

### 1. 启动服务端（推荐 Node.js 18 / 20+）

```bash
# macOS / Linux
/bin/zsh start.sh

# 或直接运行
node server.js
```

Windows 可直接双击 `start.bat`，或右键以管理员身份运行 `install-windows-service.bat` 安装无头开机自启动服务。

启动后浏览器访问：`http://127.0.0.1:8080`
- 首次进入系统时，点击登录页 **「注册管理员账号」** 完成初始化建账；后续由管理员在「账号与权限」中统一开通员工账号。
- 所有产品、账号、订单与图片默认持久化在服务端同目录下的 `data/` 文件夹，也可在「设置 → 数据备份与迁移」中在线切换至外接硬盘或 NAS 目录。

### 2. Docker / NAS 部署

```bash
docker compose up -d
```

服务端口：`8080/tcp`（Web/API/MCP）、`41234/udp`（局域网客户端自动发现）。数据卷挂载在 `./data:/data`。

---

## 目录结构

```text
OpenProductDB/
├── server.js                  # 零依赖 Node.js 主服务端（HTTP + SSE + MCP + UDP 发现）
├── index.html                 # 构建产物（单页前端应用，内置品牌资源）
├── src/index_template.html    # 前端源码模板
├── scripts/assemble.py        # 前端打包与 JS 语法校验脚本
├── desktop-app/               # Electron 桌面客户端（macOS .dmg / Windows .exe）
├── mobile-app/                # Capacitor Android 扫码客户端 & iOS PWA 入口
├── examples/                  # 示例产品导入 CSV 模板
├── docs/DEPLOYMENT.md         # 无头服务器、迁移与多端打包详解
├── Dockerfile & docker-compose.yml
├── fonts/                     # SIL OFL 1.1 开源可商用字体子集与授权文件
└── LICENSE                    # MIT Open Source License
```

---

## 二次开发与多端构建

- **重新编译前端页面**：修改 `src/index_template.html` 或替换图标后运行：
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
