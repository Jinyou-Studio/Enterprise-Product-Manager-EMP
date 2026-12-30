# EMP UI 规范（改动前必读）

> 任何 AI / 开发者在改 EMP 的界面、图标、登录页、弹窗、桌面窗口外壳之前，必须先把本文档读完再动手。
> 这里记录的每条规则都来自已发生过的真实问题，**不是建议，是验收红线**。违反任一条 = 返工。

---

## 1. 应用图标（最容易错，先看这节）

### 1.1 文件职责

| 文件 | 规格 | 用途 |
|---|---|---|
| `desktop-app/icon.png` | 1024×1024 RGBA，**四周保留约 10% 透明留白**（内容约 830px） | macOS（Dock 图标必须按苹果规范留白） |
| `desktop-app/icon-win.png` | 1024×1024 RGBA，**内容满画布（alpha bbox = 0,0,1024,1024）** | Windows / Linux 窗口、任务栏、托盘、安装包 |
| `desktop-app/build/icon-win.ico` | 含 **16 / 24 / 32 / 48 / 64 / 128 / 256** 共 7 档，每档同样满画布 | Windows exe 内嵌图标、桌面快捷方式、任务栏、安装器 |
| `emp-icon.png` | 512×512、满画布（无透明边） | Web / PWA manifest |
| `mobile-app/icon.png`、`emp-logo-mark.png` 等 | 按各自用途 | 移动端 / 品牌区，不要混用为桌面图标 |

### 1.2 硬性规则

1. **Windows / Linux 图标必须满画布**：图形内容的 alpha 外接框必须贴近画布四边（透明边距 ≤ 2%）。带 10% 留白的图只允许给 macOS 用，拿它给 Windows 会让图标比别的软件「小一圈」——这是已发生过的错误。
2. **`.ico` 必须是多尺寸**：至少 16 / 24 / 32 / 48 / 64 / 128 / 256，全部从满画布源图生成；禁止塞单尺寸 ico，禁止拿 256 一档糊弄小尺寸（小尺寸要清晰可辨）。
3. **换图标必须同步四处**，只换图不换配置等于没换：
   - 生成 `desktop-app/icon-win.png` 与 `desktop-app/build/icon-win.ico`；
   - `desktop-app/package.json`：`build.win.icon = "build/icon-win.ico"`、`build.linux.icon = "icon-win.png"`、`build.mac.icon = "icon.png"`、`build.files` 同时包含 `icon.png` 与 `icon-win.png`；
   - `desktop-app/main.js`：`APP_ICON_PATH` 按平台选图标（win/linux 用 `icon-win.png`，darwin 用 `icon.png`），并用于 `BrowserWindow` 的 `icon` 选项和托盘 `Tray`；
   - 桌面/开始菜单快捷方式由 `desktop-app/build/installer.nsh` 指向 exe，无需单独改图标，但 exe 必须重新打包才会更新。
4. **不要对满画布图做圆角外的额外缩放**；圆角本身已经包含在原图里。也不要给 Windows 图标加外部白色底板/阴影。
5. **macOS 的 10% 留白是苹果规范，不算 bug**，不要为了「和 Windows 一样大」去裁 macOS 图标。

### 1.3 生成方法（从带留白的 `icon.png` 生成满画布版）

```python
from PIL import Image
im = Image.open("desktop-app/icon.png").convert("RGBA")
bbox = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
crop = im.crop(bbox).resize((1024, 1024), Image.LANCZOS)
crop.save("desktop-app/icon-win.png", optimize=True)
crop.save("desktop-app/build/icon-win.ico",
          sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (24, 24), (16, 16)])
```

### 1.4 自检

```python
from PIL import Image
for p in ["desktop-app/icon-win.png", "desktop-app/icon.png"]:
    im = Image.open(p).convert("RGBA")
    print(p, im.size, im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
```

- `icon-win.png` 的 bbox 必须是 `(0, 0, 1024, 1024)`；
- `build/icon-win.ico` 用 `file` 或 PIL 确认包含 7 个尺寸；
- 打 32px / 48px 缩略图与旧版对比，新图应比旧图视觉大 ~20%，与 Edge / 微信等常见软件并列时不显小；
- Windows 打包后检查 `win-unpacked/EMP.exe` 图标与安装版快捷方式（旧安装升级后 Explorer 可能短暂缓存旧图标，测试时用全新安装或刷新图标缓存）。

### 1.4.1 Android 启动图标（自适应图标，最容易出「分界线」）

`mipmap-anydpi-v26/ic_launcher.xml` / `ic_launcher_round.xml` 是双层自适应图标，系统再用启动器的圆 / 圆角方 / 方遮罩裁切。规则：

1. **两层同源**：`mipmap-*/ic_launcher_background.png` 与 `ic_launcher_foreground.png` 都是**全幅不透明（alpha 全 255）的同一片连续深蓝渐变底**；前景层只是在这层底上居中叠加 EPM 立方体与电路装饰。两层边缘像素必须逐点相同，这样启动器做视差缩放时不会露出第二层颜色，也就不会出现色差环或分界线。
2. **前景层禁止自带外形**：不得包含圆角方板、描边、细亮边、内轮廓、圆角或阴影底板。母版 `emp-icon.png` 外沿那圈 1px 亮边在派生时必须淡出，否则缩放后会变成一圈明显的矩形线。图标的外形**只由系统遮罩决定**。
3. **主体必须落在安全区**：立方体、顶/底数据库图标、左右电路图标、椭圆环都要落在 108dp 画布中心的 72dp 可见区内（半径约画布 0.333），保证圆形遮罩下也不被裁掉；三种遮罩下看到的画面内容完全一致。
4. **旧版图标同源**：Android 7.1 及以下用的 `ic_launcher.png` / `ic_launcher_round.png` 用同一套渐变 + 主体，只按圆角方 / 圆形裁切，不得再出现早期那版亮蓝色外框。
5. **兜底色一致**：`values/ic_launcher_background.xml` 的 `#143563` 取渐变边缘代表色，与前景层边缘一致。

自检：5 个密度的 adaptive 画布应为 108 / 162 / 216 / 324 / 432，legacy 为 48 / 72 / 96 / 144 / 192；每个前景层 alpha 最小值 255，且与背景层四边像素最大差值为 0；分别用圆、圆角方、方三种遮罩合成预览，内部不应有任何线条或色块边界。

### 1.5 设计师交付规格（只收 4 类母版，禁止自由发挥）

只向设计师要这 4 类母版，派生规格按本规范统一生成，避免「一堆文件被混用」：

| 文件名（放 `Logo母版/`） | 内容 | 规格 |
|---|---|---|
| `01-横版全称Logo.svg` / `.png` | 横版全称 Logo（图形 + 字标） | 透明底 RGBA，长边 ≥1400px（建议 1400~2048），SVG 文字必须转曲 |
| `02-图形标.svg` / `.png` | 图形标（只图形，不带字标） | 1024×1024 透明底 PNG，**方形满画布**（alpha bbox = 0,0,1024,1024，不得带留白）；SVG 为纯矢量路径 |
| `03-方形应用图标.png` | 方形应用图标（Windows/Linux/macOS/Android 图标底稿） | 1024×1024 透明底、圆角、**满画布**（圆角约边长 20%，主体离边 ≥10%） |

第 4 类（可选但建议）：`04-深色底反白Logo.png`、`04-深色底反白图形标.png`（深色主题、启动页用）。

- **圆角不是随便画的**：自定义圆角半径取边长 20% 左右（1024 画布约 200~210px，可接受 18%~22%，不得 <12% 或 >24%）；主体图形距边缘 ≥ 边长 10%；不要投影、描边、外发光；小尺寸 16/24/32/48 下圆角要清晰。Windows/Linux 用自带圆角满画布版；macOS 由工具自动加 9%~10% 留白；iOS 要直角不透明；Android 前景为白色线稿居中。
- **禁止**：给方形图标套大留白、把横版 logo 塞进方形图标、拉伸/改色/加阴影、白底 JPG/截图/样机、自由命名文件。
- 给设计师的一页说明在母版目录内：`/Users/leemacbookpro/Documents/logo 资料/母版资料/Logo母版/说明.md`（设计师按同名覆盖即可，不碰代码）。

### 1.6 设计师母版目录 + 一键派生（不要手工逐个建文件，也不要提前生成派生文件堆在资料目录）

- 母版目录：`/Users/leemacbookpro/Documents/logo 资料/母版资料/Logo母版/`，只放发给设计师替换的文件（`01-横版全称Logo.svg/.png`、`02-图形标.svg/.png`、`03-方形应用图标.png`、`04-深色底反白Logo.png`、`04-深色底反白图形标.png`、`说明.md`）。
- 通用派生脚本：`/Users/leemacbookpro/Documents/logo 资料/母版资料/一键派生.py`（不绑定任何项目，只往 `--out` 指定的目录输出通用图标包，默认系统临时目录）。
- 通用规范 / 设计师说明也在该目录（`UI-GUIDELINES.md` 通用版、`Logo母版/说明.md`），本文件是 EMP 专属条目。
- **当前用户确认版 Logo**：图形标为用户提供的深蓝圆角方形 + 青色立方体「EPM」图标；横版全称 Logo 为 1400×444 透明底（左侧 444px 方形图标，右侧上为主字标区、下为简称与中文标语区），浅/深两版分别用于浅色/深色场景。未经用户确认不要二次设计或改色。

```bash
cd "/Users/leemacbookpro/Documents/logo 资料/母版资料"
python3 一键派生.py --check                          # 校验母版（重点：02-图形标 满画布 100%）
python3 一键派生.py --out /tmp/logo-kit              # 派生通用图标包（不写项目）
# 再按本项目路径放置：
#   logo/emp-logo-light.png        -> emp-logo-light.png
#   logo/emp-logo-mark.png        -> emp-logo-mark.png
#   windows/icon-win.png      -> desktop-app/icon-win.png
#   windows/icon-win.ico      -> desktop-app/build/icon-win.ico
#   macos/icon-mac.png        -> desktop-app/icon.png
#   web/app-icon-512.png      -> emp-icon.png
#   android/mipmap-*/         -> mobile-app/android/app/src/main/res/mipmap-*/
#   android/splash/*/         -> mobile-app/android/app/src/main/res/drawable*/
# 然后在项目根执行 python3 scripts/assemble.py，再按第 5 节验证
```

只改 `Logo母版/`，派生文件不要放回资料目录。

---

## 2. 弹窗（Modal / Overlay）规范

1. **点击触发的子流程一律用弹窗，不允许替换主卡片/整页跳转**。反面案例（已修）：登录页点「注册管理员账号」曾把登录卡片直接换成 6 字段注册表单，把登录卡片撑高、左侧标语挤出视口、底部版权行和卡片文字重叠。正确做法：独立 `#xxxOverlay` 弹窗。
2. **必须复用现有弹窗体系**，不要另写一套：
   - 结构：`.overlay > .modal > .modal-head(.modal-title/.modal-sub + .modal-close) + (form.modal-form > .modal-body + .modal-foot)`；
   - 开关：`openOverlay(id)` / `closeOverlay(id)`，Esc 由全局 `closeTopOverlay()` 处理；**同时**绑关闭按钮、取消按钮、点击遮罩空白处关闭、`aria-modal="true"` + `aria-labelledby`；
   - 表单打开后自动聚焦第一个输入框（`setTimeout(..., 30~60ms)`）；
   - 高度超出时由 `.modal-body` 内部滚动，不要撑出视口；`.modal` 自带 `max-height:min(90dvh,880px)`，手机端（≤640 断点）自动变底部 sheet，最大 92dvh。
3. **宽度与列数**：确认类 360–380px；表单类 430–460px；多步向导/列表 560–740px。宽度 ≤480px 时表单必须单列（使用 grid 两列的，记得 `@media(max-width:480px)` 回退单列）。
4. **错误提示**：统一放在 `.modal-body` 顶部 `<div class="login-error show">`；提交失败不要关闭弹窗。
5. **业务成功后的顺序**：先 `closeOverlay` 再打开下一个弹窗/进入主界面（如注册成功 → 关注册弹窗 → 自动登录 → 弹初始设置引导），避免两层叠加或 `body.style.overflow` 状态错乱。
6. **已有先例可直接抄**：`#joinHostOverlay`（连接共享主机）、`#adminRegOverlay`（注册管理员）、`#clientDownloadOverlay`（下载客户端）、`#adminExistsOverlay`（提示）、`#wizardOverlay`（初始化向导）。

---

## 3. 登录页布局规范

1. 结构固定为：`.login-wrap > .login-hero + .login-card + .login-copyright`。
2. `.login-wrap` 必须 `position:relative; padding:32px 24px 64px`；**底部 64px 是版权行预留区**。
3. `.login-copyright` 用 `position:absolute; left:0; right:0; bottom:14px`（在预留区内），**禁止 `position:fixed`**——fixed 会横跨全屏，在矮窗口压到卡片内文字。≤900px 单列断点下改为 `position:static` 随文档流排列。
4. 登录卡片高度保持恒定（约 590px）：**不允许在登录卡片内动态切换成长表单/多字段表单**，所有二级流程用弹窗（见第 2 节）。
5. 入口固定为：主按钮「登录」→「注册管理员账号」→「下载客户端」，各占一整行。连接公司共享主机由首次启动的设置引导页承担，不再在登录页常驻；不得要求员工必须在本机注册才能用。
6. 宽度适配：>1180px 双列 gap 76px；901–1180px 双列 gap 44px、hero max-width 430px；≤900px 单列居中；≤380px 按钮单列。桌面端最小窗口 1024×680 不能出现横向截断、左侧标语被裁、卡片压住 copyright 的情况。
7. 加完任何登录页相关样式后，用无头浏览器在 `1366×768 / 1280×720 / 1024×680 / 900×700 / 390×844` 检查：`.login-copyright` 与 `.login-card`、`.login-foot`、`.login-hero` 的相交面积必须全为 0，并确认无横向滚动条。

---

## 4. 桌面窗口外壳与各系统界面规范

1. **Windows 主窗不要 `titleBarOverlay`**：原生 overlay 只能整块纯色，和页面浅灰渐变/毛玻璃对不上，会出现右上角白底色块。主窗用 `titleBarStyle:"hidden"`，由页面自绘 `#winControls`（最小化/最大化-还原/关闭）。
2. `#winControls` 规则：固定在右上角 3 个 46×60 按钮；**平时背景透明与背景融合，hover 才显 `rgba(15,23,42,.075)`，关闭 hover `#E81123` 红底白叉**；深色主题单独适配；最大化状态由 `desktop:win-state` IPC 同步切换还原图标；不要自写双击最大化（与 Chromium 拖拽区冲突，会出现双触发反转）。
3. 新增任何 `BrowserWindow` 都要逐一检查：是否有标题栏残留、是否有 overlay 白块、是否设置了 `icon`（用 `APP_ICON_PATH`）、深色/浅色背景是否与窗口 `backgroundColor` 一致。`host-service.html`、`mode-dialog.html` 使用系统标题栏，不要给它们套 `#winControls`。
4. 应用内所有 `.modal-close` 必须保持透明底、hover 才显底色，不允许出现常驻色块。
5. **Windows 专属布局**：`body.app-desktop.os-win .side-brand` 需要 `padding:10px 14px 10px 16px; height:auto; min-height:64px; align-items:center`（避免品牌区贴顶被裁）；折叠态左右 padding 归零保持图标居中。
6. **天气卡样式（用户确认的无边框版）**：`ov-hero-weather` 是 hero 内嵌半透明毛玻璃卡片，圆角 16，不贴边；**不要外边框、不要 inset 高光、不要三行分层线**（`border:0`、`box-shadow:none`、`.ov-wx-head`/`.ov-wx-mid` 的 `border-bottom:0`），仅靠间距与半透明渐变+`backdrop-filter` 区分三行；`.ov-wx-tag[hidden]{display:none}` 必须保留（否则 hidden 被 inline-flex 覆盖）；≤1180px 单列时 `align-items:stretch`。
7. 首次进入/登录（含老版本升级）自动弹一次初始设置引导（`OB_DONE_KEY = "emp_onboarding_v1"`）；注册管理员成功后也要自动弹出；手动入口在头像菜单里保留。
8. **订单编号相关 UI**：新建/编辑订货单的 `#po_orderNo` 只读，配 `#poOrderNoHint` 说明「由共享主机自动分配，保存时正式取号；历史单号不可修改」；设置 → 企业信息里的「订单编号前缀」卡片（当前前缀只读、新前缀、二次确认输入、确认勾选、保存按钮）仅管理员可见可改，改完必须显示「历史单号不变，新单号使用新前缀」。首次引导（`mode-dialog.html`）与注册管理员弹窗里的公司前缀是选填项，默认建议值 `EMP`，不强制。完整规则见 `docs/ORDER-NUMBERING.md`。

---

## 5. 交付前强制自检（UI 改动缺一不可）

1. `python3 scripts/assemble.py` 必须输出 `PASS: inline script` 和 `PASS: server.js`；改了 `server.js` / `desktop-app/main.js` 还要 `node --check`。
2. **真服务端 + 临时数据目录 + 无头 Chrome 实测**，不要只看代码或静态截图：
   ```bash
   PORT=8391 DATA_DIR=/tmp/emp-check-data DISABLE_DISCOVERY=1 node server.js
   "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
     --no-sandbox --disable-gpu --disable-dev-shm-usage \
     --remote-debugging-port=9333 --remote-allow-origins=* \
     --user-data-dir=/tmp/emp-chrome about:blank
   ```
   - 注意：无头 Chrome 不加 `--no-sandbox --disable-gpu --disable-dev-shm-usage` 会出现 `Inspector.targetCrashed` / CDP 无响应；Node 22 自带 `WebSocket` 可直连 CDP，无需装 puppeteer。
3. **验收矩阵**：1366×768、1280×720、1024×680（桌面最小窗）、900×700、390×844（手机）；外加 `body.app-desktop.os-win` Windows 外框态和 `body.theme-dark` 深色态。所有尺寸都要截图，并程序化检查重叠（取 `getBoundingClientRect` 算相交面积）与 `scrollWidth <= innerWidth`。
4. 涉及弹窗/注册/登录的改动必须用 CDP 走真实点击流：点按钮 → 弹窗出现（且原卡片未变形）→ 填表提交 → 弹窗关闭 → 自动登录/下一步出现；重启服务确认 `/api/auth/has-admin` 等状态正确。
5. 涉及图标/打包的改动必须重新打包并检查产物（`desktop-app/dist/.icon-ico` 重新生成、`win-unpacked` 内资源、mac ICNS 未受影响）。
6. 清理 `/tmp` 测试数据与截图目录，确认仓库里没有多出 `data/`、`backups/`、`storage-config.json` 等运行产物。
7. 涉及订单编号、公司前缀或导入合并的改动，必须跑 `npm test`（`tests/order-prefix.test.js` 的并发取号 / 前缀切换 / 历史单号 / 非法前缀 / 冲突导入五项）。

---

## 6. 协作与发布红线（同样适用于所有 AI）

1. **一个逻辑改动 = 一个原子本地 commit**；相关文件一起提交，不拆碎、不攒批、不夹带无关改动。
2. **commit 只落本地**：不自动 push、不升版本号、不打 tag、不改仓库可见性、不发 Release。只有用户明确回复「推送」「升版推送」等指令后，才允许升版、push、打 tag、发 Release。
3. **禁止未经确认的视觉方案**：Logo、配色、图标样式以用户当次确认的为准；未确认的草稿不要写进代码、文档或长期记忆。
4. **不要让用户盲等**：构建/下载/CI 卡住或超过预期时，立刻汇报卡在哪、需要多久、有没有不阻塞主平台的替代方案（例如只缺 Linux 附加包时，先把 Windows/Mac 可下载链接给用户）。禁止为补一个非主平台附加包拖住整次交付。
5. **真机 / 真服务验证优先于口头保证**：UI 改动交付时必须给出实际测过的断点、截图或程序化检查结果。

---

*最后更新：2026-12-30（补充用户确认版 Logo 套件与 1400×444 横版布局；图标满画布修复、注册弹窗改造、登录页重叠修复；设计师交付规格与一键替换模板）*
