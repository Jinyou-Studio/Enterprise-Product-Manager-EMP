# PDA 通用客户端（工业手持终端）

面向市面主流工业 PDA 的一套客户端能力：同一个 Android 安装包，通过「通用硬件抽象层 + 可学习按键映射」适配绝大多数机型，不需要为每家厂商单独出包。业务数据与权限仍全部来自公司自有 EMP 服务端，PDA 只负责采集与作业。

## 1. 覆盖范围

| 项目 | 支持情况 |
| --- | --- |
| 系统 | Android 5.1+（minSdk 22，compileSdk/targetSdk 34），覆盖绝大多数在役 Android PDA |
| 主流品牌 | Zebra / Motorola（DataWedge）、Honeywell、Datalogic、Urovo 优博讯、Seuic 东大集成、Newland 新大陆、iData、Chainway、Sunmi 商米、通用国产扫描头方案 |
| 扫码 | 键盘楔 HID、厂商广播 Intent、软触发扫描键、摄像头 / 拍照识码（BarcodeDetector / ZXing） |
| 按键 | 任意物理键（扫描键、PTT、F1–F12、音量键、导航键、厂商自定义 keyCode），通过学习绑定 12 类动作 |
| 反馈 | 蜂鸣、振动、屏幕常亮、电量/设备信息自检 |
| 屏形态 | 复用 `body.app-mobile` 响应式布局，兼容小屏 320–480px、带物理键盘、横竖屏切换 |
| 不支持 | Windows CE / Windows Mobile 老终端、厂商私有 SDK 高级功能（如专属 RFID/UHF、指纹、加密芯片）；这类设备可继续用浏览器访问服务端页面 |

## 2. 三种扫码来源（自动归一化）

所有来源统一进入 `pdaHandleBarcode(code, source)`，再做去重、反馈、路由到「扫码出入库」业务页：

1. **键盘楔 HID（覆盖最广）**：内置扫描头默认以键盘方式输出字符并以 Enter/Tab 结尾。前端按「字符间隔 < 60ms、总时长 < 1.2s、长度 ≥ 4、终止符紧跟」识别为扫码，避免把人工输入误判为条码；只在扫码输入框或页面非输入态启用。
2. **厂商广播 Intent**：原生 `EmpPdaBridge` 注册 16 个常见 action，遍历 extras 按白名单键 + 可打印字符启发式提取条码值，过滤 symbology / timestamp / status 等元数据字段。额外 action 可在 PDA 设置里逗号分隔追加（`setScanActions`）。
3. **摄像头 / 拍照识码**：复用既有 `BarcodeDetector` 与本地 `assets/zxing-browser.min.js`，用于无扫描头或扫描头故障的兜底。

去重窗口默认 600ms（连续重复扫同一码不重复提交），可在设置中通过 `dedupeMs` 调整（本地存储 `emp_pda_settings_v1`）。

## 3. 按键映射（适配任意厂商）

原生 `MainActivity.dispatchKeyEvent` **只上报、不消费**按键，保证输入框与系统返回键在所有机型正常；Web 层把 `keyCode` 映射到动作：

| 动作 | 默认键码 | 说明 |
| --- | --- | --- |
| 触发扫码 | F1–F12(131–142)、220/221、280–303 | 调用厂商软触发 Intent（DataWedge / Honeywell / 通用），无原生桥时开摄像头 |
| 确认提交 | 13 / 66 / 160 | 在扫码页提交入库/出库/盘点 |
| 数量 ±1 | 24 / 25（音量键） | 调整扫码数量 |
| 切换入库/出库/盘点 | 未绑定 | 建议绑定到设备功能键 |
| 清空、导航、返回、打开设置 | 未绑定（back 默认 4/111） | 全部可学习 |

**学习方式**：我的 →「PDA 设备与按键」→ 点某动作「学习」→ 按设备上的物理键 → 显示检测到的 keyCode → 「保存设置」。无需知道厂商 keyCode 表，也不用改代码或重新打包；配置随设备本地持久化。

## 4. 厂商侧配置（仅在广播模式需要）

多数 PDA 出厂即为键盘楔，装包即可用。若改用广播输出，把扫描工具的 Intent action 设为下列之一，或在 PDA 设置里追加自定义 action：

- Zebra DataWedge：新建 Profile 关联 EMP，Intent output 启用，action 填 `com.emp.app.SCAN`（或 `com.symbol.datawedge.api.RESULT_ACTION`），`com.symbol.datawedge.data_string` 作为数据字段；
- Honeywell / Datalogic / Urovo / Seuic / Newland / iData：在各自「扫描设置 → 输出方式 → 广播 Intent」中把 action 设为 `com.emp.app.SCAN`，数据字段保持默认即可（桥会启发式识别）；
- 未知厂商：在 PDA 设置「厂商扫码广播 Action」里填入实际 action，逗号分隔可填多个。

## 5. 安装包与运行

- 交付物：`EMP-<版本>-pda-universal.apk`（与 `EMP-<版本>-android.apk` 为同一构建产物，PDA 命名便于分发），由 CI `mobile-android` job 产出。
- 安装：直接安装到 PDA；首次打开在连接页勾选「PDA / 工业手持终端模式」（检测到原生桥时自动勾选），连接公司服务端后即以 `?app=pda` 进入 PDA 模式。
- 离线能力：服务端不可用时沿用既有离线 localStorage 模式；PDA 设置与按键映射保存在设备本地。

## 6. 真机验收清单（建议逐项过一遍）

1. 装包 → 连接页自动勾选 PDA 模式 → 登录后「我的」出现「PDA 设备与按键」；
2. 设置弹窗显示真实品牌/型号、Android 版本、电量、广播注册状态；
3. 键盘楔扫描一个在库条码 → 自动进入扫码出入库 → 显示产品/SKU、蜂鸣或振动 → 提交入库后库存变化；
4. 连续扫同一码两次 → 600ms 内只记一次；扫不同码 → 均记录；
5. 点「学习」→ 按设备扫描键 → 显示 keyCode → 保存 → 按该键可软触发扫描；
6. 广播模式：按第 4 节配置后扫码，设置页「最近扫码」显示来源为厂商广播；
7. 无扫描头设备用「拍照 / 相册识码」兜底；
8. 深色主题、横竖屏切换、屏幕常亮、低电量场景无异常。

> 不同厂商的私有 SDK 能力差异极大，本方案以「标准 Android + 通用广播 + 键盘楔 + 可配置映射」覆盖共性能力；专有硬件（UHF RFID、指纹、加密模块）需要对应厂商 SDK 定制，不在通用包内。
