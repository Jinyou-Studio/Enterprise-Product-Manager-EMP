# 订单编号与公司前缀规范

适用范围：共享主机上的采购订货单编号。编号只在**共享主机服务端**生成，客户端、移动端、PDA 与 MCP 工具都只能拿到主机分配的最终单号。

---

## 1. 公司前缀的设置权限与首次引导

| 环节 | 入口 | 规则 |
|---|---|---|
| 首次引导（主机初始化） | `desktop-app/mode-dialog.html` 第二步 A「公司订单前缀（选填）」 | 选填，默认建议值 `EMP`；留空即使用建议值。由本机（loopback）一次性写入 `POST /api/company/order-prefix/bootstrap` |
| 注册管理员 | 登录页「注册管理员账号」表单同名选填项 | 仅当前缀尚未初始化时生效；已初始化不覆盖 |
| 日常修改 | 设置 → 企业信息 →「订单编号前缀」卡片 | **仅 `admin` 角色**；需勾选确认并再次输入新前缀（二次确认），写入操作日志 |

- 普通员工不可改：服务端 `PUT /api/company/order-prefix` 强制 `admin`，`/api/meta` PUT 会忽略 `company.orderPrefix` 的变化（非管理员显式改动直接 403）。
- 中文公司名只存在 `meta.company.name / enName`，**不参与单号拼接**。
- 前缀存于 `meta.company.orderPrefix`；外部篡改配置时 `loadOrderPrefix()` 防御性回退到 `EMP`。

## 2. 前缀字符规则

- 长度 **2–6 位**，仅大写字母与数字。
- 排除易混淆字符 `0 / O / 1 / I / L`；允许字符集 `ABCDEFGHJKMNPQRSTUVWXYZ23456789`（正则 `^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{2,6}$`）。
- 禁止中文、空格、连字符 `-` 及其他符号作为前缀内容；连字符只作为单号各段之间的分隔符。
- 服务端 `validateOrderPrefix()` 是唯一校验真源；桌面引导页、注册页、设置页做同规则的前端预校验。

## 3. 单号格式

```
{公司前缀}-{单据类型}-{业务日期}-{当日序列}
```

当前只有一种单据类型，因此**省略单据类型段**，实际形态为 `JY88-20261230-0001`：

- 公司前缀：见 §2。
- 单据类型：当前 `doc_type = ""`（空），单号里不出现该段；数据结构已预留，未来填入 `PO` / `SO` 等即可自动增加该段，无需改计数表结构。
- 业务日期：取订单 `orderDate`（`YYYY-MM-DD`），单号中写成 `YYYYMMDD`；非法日期回落到东八区当天。
- 当日序列：4 位零填充，每个计数桶从 1 开始。

订单对象上预留/记录：`companyPrefix`、`docType` 与 `doc_type`（同一值，便于按字面或驼峰读取）、`bizDate`、`seq`、`allocatedBy`（项目编号/实例 ID）。

## 4. 计数表与原子取号

计数表文件 `order-counters.json`，主键 **(company_prefix, doc_type, biz_date)**，字段：

```json
{ "company_prefix": "JY88", "doc_type": "", "biz_date": "2026-12-30", "next_seq": 15, "updatedAt": "..." }
```

> **关于 `UPSERT ... RETURNING` 与事务**：本项目是零外部依赖的 JSON 持久化（见 AGENTS.md §1），没有 SQL 引擎。因此用**等价语义**实现，不引入 SQLite：
> 1. `withOrderTx()` 把所有取号/建单/导入串行化为一个写者临界区；
> 2. `upsertCounterReturning()` 在内存计数表上按主键 UPSERT 并返回本次序号（等价 `RETURNING`）；
> 3. 计数表与 `orders.json` 在**同一临界区**内经 `writeJsonAtomic()`（临时文件 + `fsync` + `rename`）落盘；建单失败则把计数表回滚到快照；
> 4. 启动时 `reconcileOrderCounters()` 按已发订单的 `seq` 自愈计数桶；
> 5. 分配时若发现单号已被历史/导入订单占用，继续推进计数直到不撞号。
>
> 若将来引入真正的关系库，只需把 `upsertCounterReturning()` 换成 `INSERT ... ON CONFLICT DO UPDATE SET next_seq = next_seq + 1 RETURNING next_seq - 1`，并与订单 INSERT 放在同一 `BEGIN ... COMMIT`，业务语义不变。

`POST /api/orders` / MCP `create_purchase_order` 一律忽略客户端传来的 `orderNo`，由主机分配。前端 `GET /api/order-number/preview?date=...` 只返回**不占号**的预览值，用于新建弹窗展示。

`PUT /api/orders/{id}` 强制保留 `orderNo`、`companyPrefix`、`docType`/`doc_type`、`bizDate`、`seq`、`allocatedBy`，**历史订单号永不改变**。

## 5. 修改前缀

`PUT /api/company/order-prefix`（admin）请求体：

```json
{ "prefix": "AB2", "confirm": true, "confirmText": "AB2" }
```

- 缺二次确认或 `confirmText` 不一致 → 400；非管理员 → 403；与当前相同 → 400。
- 写 `appendAudit()` 操作日志（`category: system`, `type: 订单前缀`, `change: 旧 → 新`）。
- **不改任何历史订单**，也不动旧计数桶；新前缀的键不存在，取号自然**从 1 开始新桶**。
- 响应带 `message: "历史单号不变，新单号使用新前缀"`，设置页用同样文案提示并 toast。

## 6. 数据迁移 / 合并导入的冲突检测

| 接口 | 说明 |
|---|---|
| `POST /api/orders/import/check` | 管理员预检，返回 `{ total, conflicts, clean }`，不写数据 |
| `POST /api/orders/import` | 管理员导入，`duplicatePolicy` 仅支持 `reject`（默认）/ `skip`，**不支持覆盖** |

- 冲突定义：与主机现有单号相同，或导入批次内部重复；两者都会在 `conflicts[]` 里给出 `index / orderNo / reason / existingId`。
- `reject` 且存在冲突 → **409 并阻止导入**，错误消息列出冲突单号，不静默覆盖。
- `skip` → 明确跳过冲突项，返回结果含 `skipped` 与完整 `conflicts`。
- 导入在 `withOrderTx()` 内二次检测（防并发），并按导入订单的 `seq` 推进计数表，避免后续取号撞上导入的历史单号。
- 完整备份 `GET /api/backup/full` 已包含 `order-counters.json`，迁移后计数不会回退。

## 7. 单主机唯一写入

- 不同公司使用独立主机实例时，前缀**无需跨公司唯一**（前缀只在本主机内分桶）。
- 同一公司**只允许一台共享主机生成最终单号**：客户端不再本地生成最终号，全部走服务端 `doCreateOrder()`；服务端已有的双活保护（`conflictUntil` / 423「检测到同一项目库的另一主机在运行，已暂停写入」）会阻止同一项目库的多个实例各自写号。
- 订单上的 `allocatedBy` 记录项目编号/实例 ID，便于追溯是哪台主机发的号。

## 8. 测试

```bash
npm test
```

`tests/order-prefix.test.js` 用 `node:test` + 内置 `fetch` 启动隔离服务端（临时 `DATA_DIR`、非默认端口、`DISABLE_DISCOVERY=1`），覆盖：

1. 同前缀并发取号（12 路并发，序号唯一无跳重）；
2. 改前缀后新旧桶隔离，新桶从 1 开始；
3. 历史单号不变（改前缀 + 编辑订单后回读）；
4. 非法前缀字符校验（易混字符、小写、中文、连字符、空格、长度越界）；
5. 冲突导入拦截（预检 / `reject` 409 / `skip` 明确列出跳过项）。

测试结束自动关闭服务端并清理临时目录，不触碰仓库 `data/`、`backups/`。
