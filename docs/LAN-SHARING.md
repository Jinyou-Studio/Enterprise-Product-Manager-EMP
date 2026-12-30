# EMP 局域网共享与首次引导 · 协议基线（冻结）

> 本文是需求与架构基线的实现落点说明，不绑定旧技术栈的安装/报错/运行假设。
> **唯一类型真源**：`shared/lan-protocol.d.ts`（全局命名空间 `EMPLan`）。
> **唯一运行时真源**：`shared/lan-protocol.json`（协议版本、发现标识、状态词表、错误码、用户文案）。
> **一致性门禁**：`python3 scripts/check-lan.py`（CI `typecheck` job 强制步骤）。
> 三套 `tsconfig` 均引用冻结类型；前端由 `scripts/assemble.py` 注入 `window.EMP_LAN_PROTOCOL`；桌面端读取安装包内 `server/lan-protocol.json`；Android/PDA 内嵌由真源生成的协议片段。任何一端新增状态、错误码或文案，必须先改真源并让门禁通过。

---

## 1. 名词表（冻结，禁止同义词）

| 名词 | 取值 | 定义 |
| --- | --- | --- |
| 角色 `Role` | `local` / `host_with_ui` / `headless_host` / `client` | 见 §2 角色矩阵 |
| 连接状态 `ConnectionState` | `self_check`, `discovering`, `candidate_found`, `multiple_hosts`, `connecting`, `connected`, `waiting_host`, `host_starting`, `version_incompatible`, `pairing_required`, `local_no_network`, `local_no_permission`, `local_discovery_disabled`, `network_isolated` | 见 §3 状态机 |
| 健康分级 `HealthStage` | `process_stopped`, `db_unavailable`, `db_migrating`, `pairing_required`, `protocol_incompatible`, `ready` | 见 §4 |
| 错误归属 `ErrorCategory` | `none` / `local` / `host` | 客户端提示必须区分本机问题与主机问题 |
| 错误码 `ErrorCode` | `NONE`, `LOCAL_NO_NETWORK`, `LOCAL_NO_LAN_PERMISSION`, `LOCAL_DISCOVERY_DISABLED`, `HOST_NOT_FOUND`, `HOST_NOT_STARTED`, `HOST_DB_STARTING`, `HOST_DB_UNAVAILABLE`, `HOST_VERSION_INCOMPATIBLE`, `HOST_PAIRING_REQUIRED`, `MULTIPLE_HOSTS`, `NETWORK_ISOLATED` | 见 §5 |
| 主机实例 ID | `/api/health.instanceId`（UUID） | 客户端唯一稳定身份；**裸 IP 不作为长期身份** |
| 协议版本 | `1` | 客户端与主机健康检查均携带，不兼容提示升级而非崩溃 |
| 发现协议 | 请求 `EMP_DISCOVER_V1`，应答 `EMP_HOST_V1`，UDP `41234` | UDP 端口属于协议标识；**HTTP 数据端口不写死** |

## 2. 角色矩阵（只定义四种）

| 角色 | 启动行为 | 数据位置 | 界面 | 局域网广播 |
| --- | --- | --- | --- | --- |
| `local` 本机模式 | 启动本机内置服务 | 本机 | 工作台 | 默认不开启；手机/PDA 要访问时开启 `shareLan` 即成为 `host_with_ui` 能力 |
| `host_with_ui` 本机兼主机 | 启动本机内置服务 + `HOST=0.0.0.0` | 本机（唯一主数据） | 工作台 + 托盘 | 开启 |
| `headless_host` 专用无头主机 | `--host-service --silent` / `EMP_ROLE=headless_host` 后台常驻，注册开机自启 | 本机（唯一主数据） | 不进入登录页；托盘/状态页显示端口与广播状态 | 开启 |
| `client` 纯客户端 | 自检 → 发现 → 健康检查 → 心跳；找不到则 `waiting_host` 自动重试 | 不持有主数据库，只读缓存 | 工作台 | 不广播、不启本地服务 |

硬规则落实：
- 一台电脑的公司只装一个包，默认本机模式；手机/PDA 需要访问时这台电脑同时开启局域网主机能力，不需要第二套程序。
- 员工电脑找不到共享服务器时**不得自动变成本地主机**；`resolveSharedHost()` 内不含 `startBuiltinServer`（门禁静态检查）。
- 多机共享时数据只存在唯一共享服务器上，客户端只调用主机 API，永不直连数据库。

## 3. 发现与连接状态机

**主机启动顺序**（`server.ts` listen 回调）：`server.listen(PORT)`（端口 `0` 时由系统分配并回填）→ `HOST_HEALTH_STAGE = db_migrating` → `checkDatabaseReady()` → `HOST_READY = stage === ready` → `ensureDailySnapshot()` → **仅就绪后** `startDiscoveryResponder()` 广播/应答。数据库未就绪或迁移中时不对外宣告可用，广播报文带 `healthStage`。

广播字段（`EMPLan.HostAnnounce`，只暴露必要非敏感信息）：`magic, instanceId, displayName, protocolVersion, port, hostname, ips, needsPairing, capabilities, healthStage, tableId, projectId, version`。

**客户端启动流程**（桌面 `resolveSharedHost()` / 移动端 `autoDiscoverAndConnect()` 共用状态词）：

```
self_check → discovering → candidate_found → connecting → connected ⇄ (心跳 15s)
   │              │              │                └→ host_starting / version_incompatible / pairing_required（分级）
   │              │              └→ multiple_hosts（候选列表/锁定实例）
   │              └→ waiting_host（等待共享服务器开机，自动重试中，不弹红色技术报错）
   └→ local_no_network / local_no_permission / local_discovery_disabled
兜底：network_isolated（二维码配对 / 管理员预置稳定地址 / 稳定域名）
```

- 本机自检：网络接口、`dgram` 绑定、macOS 本地网络权限引导；发现能力不可用时降级到 `local_discovery_disabled`。
- 实例 ID 缓存：`lastHostInstanceId`（桌面 config）、`emp_mobile_host_instance`（移动端 localStorage）；地址和端口现查现用，IP 每天变化不触发首次引导页。
- 管理员锁定：`lockedInstanceId`；不在线时保持 `waiting_host`，绝不静默选别的主机。
- 管理员预置：`pinnedHostUrl` / `emp_mobile_pinned_host`；广播发现不是唯一连接方式。
- 心跳由 `startAutoReconnect()`（桌面 15s）与移动端重试（8s）驱动；主机下线回到等待状态自动重试。

**多主机选择规则**：`selectCandidate()` — 有锁定实例则只选该实例；否则若 `lastHostInstanceId` 唯一匹配则选它；列表 >1 时进入 `multiple_hosts` 并展示候选，绝不静默选一个写入。

## 4. 健康检查分级（`GET /api/health`）

返回 `EMPLan.HealthResponse`：`ok` 只表示「服务与数据库就绪且协议兼容」；`healthStage` 给出分级；`needsPairing` 是可选增强，不影响 `ok`。

| 分级 | 客户端状态 | 用户文案 |
| --- | --- | --- |
| `process_stopped` | `waiting_host` | 等待共享服务器开机，自动重试中 |
| `db_unavailable` / `db_migrating` | `host_starting` | 共享服务器正在启动 |
| `pairing_required` | `pairing_required` | 需要业务操作员或管理员配对 |
| `protocol_incompatible` | `version_incompatible` | 共享服务器版本与客户端不兼容，请升级 |
| `ready` | `connected` | 已连接共享服务器 |

客户端请求携带 `?protocolVersion=1`；主机升级后旧客户端收到 `protocol_incompatible`，提示升级而不是崩溃。

## 5. 错误分类与提示规范

| 归属 | 错误码 | 状态 | 文案 |
| --- | --- | --- | --- |
| 本机 | `LOCAL_NO_NETWORK` | `local_no_network` | 本机没有网络 |
| 本机 | `LOCAL_NO_LAN_PERMISSION` | `local_no_permission` | 本机未授予本地网络权限 |
| 本机 | `LOCAL_DISCOVERY_DISABLED` | `local_discovery_disabled` | 本机发现能力被禁用 |
| 本机 | `NETWORK_ISOLATED` | `network_isolated` | 当前网络隔离了设备，请扫码配对或使用管理员地址 |
| 主机 | `HOST_NOT_FOUND` / `HOST_NOT_STARTED` | `waiting_host` | 等待共享服务器开机，自动重试中 |
| 主机 | `HOST_DB_STARTING` / `HOST_DB_UNAVAILABLE` | `host_starting` | 共享服务器正在启动 |
| 主机 | `HOST_VERSION_INCOMPATIBLE` | `version_incompatible` | 共享服务器版本与客户端不兼容，请升级 |
| 主机 | `HOST_PAIRING_REQUIRED` | `pairing_required` | 需要业务操作员或管理员配对 |
| 主机 | `MULTIPLE_HOSTS` | `multiple_hosts` | 发现多个共享服务器，请选择 |

- 禁止把所有连接失败统一显示为技术性报错；文案映射集中在 `shared/lan-protocol.json.messages`，门禁校验完整。
- 主机端可导出诊断日志（`emp-startup.log`、主机状态页）；客户端「复制诊断信息」返回 `EMPLan.DiagnosticReport`，普通员工无需理解技术细节。

## 6. 首次启动引导页（`desktop-app/mode-dialog.html`）

只在 `setupCompleted === false` 时出现一次；后续启动按已保存角色直接运行。

- **第一步**：A 将本机作为共享服务器 / B 已有共享服务器本机作为员工电脑。检测到已有主机或本机已有主机服务运行时 A 置灰并显示主机名/地址；`advancedNewHost` 提供「高级：仍然新建主机」并二次确认、提示可能产生多个主机。
- **第二步 A**（`branchA`）：数据路径推荐默认、可改、校验可写/权限/磁盘空间，明确禁止共享文件夹与网络盘；可选导入已有数据；运行方式选择「同时打开工作界面」→ `host_with_ui` 或「仅后台服务器」→ `headless_host`。**该路径是本机主数据目录，不是共享文件夹**；完成设置即自动对外共享（HOST=0.0.0.0 + UDP 发现应答），其他设备无需选择路径、无需配对码。桌面端把 `cfg.dataDir` 传给内置服务端 `DATA_DIR`；数据库晚于监听就绪时轮询补开广播。
- **第二步 B**（`branchB`）：**不出现本机数据存储路径**；自动发现、一个则确认、多个则候选列表；兜底含二维码配对（BarcodeDetector + 粘贴二维码内容/配对码）、手动填写一次稳定地址、管理员预置地址。
- **落点**：`finishSetup()` 保存角色后 — 共享服务器+界面 → 启动主机服务进工作台；仅后台 → 不进登录页、注册开机自启并 relaunch `--host-service --silent`（状态页仍显示一次，便于查看员工连接地址）；员工电脑 → 连接成功进工作台（如启用操作员/权限再走业务登录）。`finishSetup()` 必须捕获启动异常并回传给引导页，避免卡在「正在保存设置并启动…」反复要求设置。
- **管理入口**：「更改本机角色 / 更换共享服务器」重走对应分支并校验；日常 IP/端口变化不触发引导页。
- **无图形环境**：`--role=...`、`EMP_ROLE`、`EMP_PINNED_HOST_URL`、`EMP_LOCKED_INSTANCE_ID`、`EMP_DATA_DIR` 由 `applyInstallPolicy()` 完成等效设置，不依赖引导页。

## 7. 配置三层

| 层 | 内容 | 落点 |
| --- | --- | --- |
| 安装包内置 | 发现协议标识、协议版本、默认角色策略 | `shared/lan-protocol.json`（打包到 `server/`）、`build.files` |
| 运行时自动 | 主机实例 ID、上次成功实例 ID、角色 | 桌面 `emp-client-config.json`；移动端 localStorage |
| 管理员预置 | 固定域名、锁定实例、部署策略 | 安装参数 / 环境变量 / 管理入口 |

数据库层由 `server.ts` 的 `DATA_DIR` / `storage-config.json` 抽象，支持本地数据库与机房/NAS 切换；换主机提供备份、恢复、迁移流程（每日 zip 快照 + `/api/deploy-package`）。

## 8. 统一安装包与系统权限

- Windows / macOS 各一个包（`desktop-app`），Android 与 PDA 共用 `EMP-0.1.5-pda-universal.apk`；Linux/NAS/机房用容器镜像或服务端包。**目标机无需预装额外运行时**（内置 Electron/Node 运行时）。
- 统一安装包内同时含客户端能力与可选主机能力（`--host-service`、`shareLan`、托盘、开机自启）。
- 防火墙按程序放行：`netsh advfirewall firewall add rule ... program="EMP.exe"`（`install-windows-service.bat`），不只按固定端口；UDP 41234 是发现协议标识。
- macOS 本地网络权限：自检与 `local_no_permission` 文案引导；容器部署注意广播可达，跨网段用域名/反向代理/企业组网 + 管理员预置地址。
- 扫码设备适配层见 `docs/PDA.md`：广播 / 厂商 SDK / 键盘楔归一为「扫码结果」，业务层不感知硬件通道，物理扫描键只上报结果。

## 9. 验收用例矩阵（Agent G）

| # | 用例 | 实现落点 | 自动验证 |
| --- | --- | --- | --- |
| 1 | 单人一台电脑只装一个包 | `local` 默认本机模式，单包 | 门禁 + typecheck |
| 2 | 老板机共享、员工零输入连接 | `host_with_ui` 广播 + `client` 自动发现 | 隔离服务端 + 广播字段冒烟 |
| 3 | 员工先开机老板后开机 | `waiting_host` + 15s/8s 自动重试 | 状态机门禁 |
| 4 | 主机重启 IP 变化 | 实例 ID 缓存 + 现查现用地址 | 门禁（禁止裸 IP 身份） |
| 5 | 常用端口被占用 | `findFreePort` / `PORT=0` 回填实际端口 | 隔离服务端 `PORT=0` 冒烟 |
| 6 | 目标机无额外运行时 | Electron/Node 自包含 | 打包清单门禁 |
| 7 | Mac 主机 + Windows 客户端互通 | 跨平台 UDP + HTTP | 需真机 |
| 8 | Mac 无头主机自启 | `setLoginItemSettings` / `--host-service` | 需真机 |
| 9 | Android/PDA 自动发现与扫码 | `EmpPdaBridge` + 统一状态机 | `check-pda.py` / `check-lan.py` |
| 10 | 网络隔离兜底 | 二维码配对 / 管理员预置地址 | 引导页 CDP 点击流 |
| 11 | 多主机锁定有效 | `lockedInstanceId` + `selectCandidate` | 门禁静态检查 |
| 12 | 备份/恢复/换主机迁移 | 每日快照 + `/api/deploy-package` | 既有冒烟 |
| 13 | 主机未就绪提示「正在启动」 | `host_starting` 状态文案 | 门禁文案映射 |
| 14 | 员工分支不出现数据路径 | `branchB` 区块 | 门禁静态检查 |
| 15 | 后台模式不进登录页 | `finishSetup` relaunch | 代码路径检查 |
| 16 | 引导不重复出现 | `setupCompleted` | 门禁关键字检查 |

## 10. 禁止事项对照

`shared/lan-protocol.json.forbidden` 列出 8 条硬禁止；`scripts/check-lan.py` 对其中最易退化的 4 条做静态门禁（自动变本机主机、静默选主机、员工分支数据路径、高级入口二次确认），其余由架构与文档约束。
