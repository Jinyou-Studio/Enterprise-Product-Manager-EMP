# HarmonyOS NEXT（华为鸿蒙）客户端

面向 HUAWEI 鸿蒙设备（HarmonyOS NEXT / 5.0+，API 12）的原生客户端工程。与 Android / iOS 客户端一致：**所有业务数据仍保存在公司自有服务端**，鸿蒙壳只负责发现并连接局域网内的 EMP 服务端。

## 1. 与 Android / iOS 客户端的关系

| 设备 / 系统 | 交付物 | 说明 |
| --- | --- | --- |
| Android / HUAWEI EMUI、HarmonyOS 2/3/4（兼容 APK） | `EMP-<版本>-android.apk` | 直接安装同一 Android 包 |
| iOS / iPadOS | `EMP-<版本>-ios-unsigned.ipa` | 未签名包，需 AltStore / Sideloadly / Xcode 签名 |
| HarmonyOS NEXT（纯血鸿蒙，不再兼容 APK） | `EMP-<版本>-harmonyos-project.zip` → `.hap` | 本工程，用 DevEco Studio 出包 |

## 2. 工程结构（`harmony-app/`）

```
AppScope/app.json5                     应用包名 com.emp.app / versionName / versionCode
AppScope/resources/base/media/         应用图标（派生自 emp-icon.png）
entry/src/main/module.json5            Stage 模型 Ability、设备类型、INTERNET/网络信息权限
entry/src/main/ets/entryability/        EntryAbility（加载 pages/Index）
entry/src/main/ets/pages/Index.ets     ArkTS Web 壳：rawfile 连接页 → 服务端 ?app=mobile
entry/src/main/resources/rawfile/       connect.html（由 prepare-harmony.py 生成，不入库）
build-profile.json5 / hvigorfile.ts / oh-package.json5 / hvigor/   DevEco / hvigor 工程配置
```

`entry/src/main/ets/pages/Index.ets` 用 `Web` 组件加载随包内置的 `connect.html`（复制自 `mobile-app/www/index.html`）：自动搜索局域网服务端、支持手动输入地址、记住上次地址，成功后跳转 `http://<服务端>/?app=mobile&capOrigin=...` 进入手机/平板布局。界面右上角「切换服务端」可回到连接页。

`connect.html` 中的 `window.EMPLan` 是 Android 原生 UDP 发现桥，在鸿蒙 WebView 中不存在，会自动退化到 HTTP 网段扫描兜底，功能不受影响。

## 3. 出包步骤（生成 .hap）

1. 准备工程（生成 rawfile 并同步版本号）：
   ```bash
   python3 scripts/prepare-harmony.py
   python3 scripts/check-version.py
   ```
2. 用 **DevEco Studio 5.0+** 打开 `harmony-app/`，等待 hvigor 同步完成（首次会自动补齐 wrapper 与 `@ohos/hvigor-ohos-plugin`）。
3. 配置签名：`File > Project Structure > Signing Configs`，登录华为开发者账号自动生成调试证书；正式分发需申请发布证书与 Profile。
4. 构建：`Build > Build Hap(s)/APP(s) > Build Hap(s)`，或命令行：
   ```bash
   bash scripts/build-harmony.sh
   ```
   产物位于 `entry/build/default/outputs/default/entry-default-signed.hap`，脚本会复制到 `dist/`。
5. 安装：`hdc install <hap路径>`，或在 DevEco 中直接运行到真机/模拟器。

> GitHub Actions 托管 runner 没有 HarmonyOS SDK 与华为签名材料，**无法产出可直接安装的签名 .hap**；CI 的 `mobile-harmony` job 产出的是已注入 `connect.html`、版本号校验通过的完整 DevEco 工程压缩包 `EMP-<版本>-harmonyos-project.zip`，下载后导入 DevEco 即可一键出包。

## 4. 版本与一致性

- `VERSION` 是唯一版本源；`scripts/prepare-harmony.py` 同步 `AppScope/app.json5` 的 `versionName` / `versionCode` 与两个 `oh-package.json5` 的 `version`。
- `versionCode` 规则：`major*10000 + minor*100 + patch`（`0.1.0` → `100`），与 Android `build.gradle` 一致。
- `scripts/check-version.py` 在 CI 中强制校验所有平台版本一致。

## 5. 权限与隐私

仅申请 `ohos.permission.INTERNET` 与 `ohos.permission.GET_NETWORK_INFO`。不采集、不上传任何客户数据；连接地址仅保存在应用本地 Preferences / Web domStorage 中。
