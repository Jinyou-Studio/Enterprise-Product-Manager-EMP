# AGENTS.md — OpenProductDB

Guidelines for AI coding agents working in `/Users/leemacbookpro/Documents/Antigravity/OpenProductDB`.

> **UI / 图标 / 登录页 / 弹窗 / 桌面窗口改动前，必须先读 [`docs/UI-GUIDELINES.md`](docs/UI-GUIDELINES.md)（强制规范，验收红线）。** 里面记录了图标满画布要求、弹窗体系、登录页布局、各系统界面检查清单与发布纪律。

---

## 1. Project Overview & Hard Rules

OpenProductDB is a local-first, zero-runtime-dependency enterprise Product Information Management (PIM) + Warehouse Management (WMS) + Purchase Order + AI Agent (MCP / OpenAPI) system.

1. **Zero-dependency server**: `server.js` MUST use only Node.js built-in modules (`http`, `https`, `dgram`, `fs`, `os`, `path`, `crypto`). Do NOT add `package.json` or third-party `npm` dependencies to the root directory.
2. **Never edit `index.html` directly**: The frontend source of truth is `src/index_template.html`. After every edit to `src/index_template.html` (or `logo-mark.png` / `logo-full.png`), rebuild via:
   ```bash
   python3 scripts/assemble.py
   ```
   `scripts/assemble.py` injects brand data URIs into `index.html` and runs `node --check` on both the compiled inline `<script>` and `server.js`.
3. **Scope & cleanliness**: Keep all edits, builds, and tests inside `OpenProductDB/`. Never modify sibling projects, and never commit or leave test artifacts in `data/`, `backups/`, or `storage-config.json`.
4. **Open-source privacy**: Never hardcode real company names, addresses, phone numbers, internal LAN IPs, API keys, or employee credentials in source code, defaults, or docs.
5. **Atomic commit per logical change**: Every time a logical feature or fix is completed, make one atomic `git commit` after verifying the build/tests pass (related files together; do not split one change into many tiny commits, do not batch unrelated changes, do not leave uncommitted work piling up). Before committing, check `git status` to ensure no runtime `data/`, `backups/`, or `storage-config.json` files are staged. A commit is local only — never `git push`, bump the version, or create a tag automatically.
6. **Versioning (release-only)**: `VERSION` is the single source of truth for `server.js` and `scripts/assemble.py`. **Do NOT bump the version during normal development or on every modification.** Only bump it when preparing an official release (tag / Release / customer delivery): sync all version files in one commit (`VERSION`, `desktop-app/package.json`, `desktop-app/main.js`, `mobile-app/package.json`, `mobile-app/www/index.html`, `mobile-app/android/app/build.gradle`, `mobile-app/android/app/src/main/res/xml/config.xml`, `mobile-app/android/app/src/main/assets/public/index.html`, `docs/DEPLOYMENT.md`), rebuild `index.html` via `python3 scripts/assemble.py`, then create the `vX.Y.Z` tag only after all platforms pass CI and real-machine acceptance. Never reuse or rewrite an existing tag.

---

## 2. Repository Map

- `server.js` — Single-file Node.js server (HTTP API, static `index.html` & `/data/uploads/`, SSE `/api/events`, Streamable HTTP MCP `/mcp`, OpenAPI `/api/openapi.json`, UDP `41234` LAN discovery, atomic JSON writes via `writeJsonAtomic`, daily `.zip` snapshots).
- `src/index_template.html` — Single-page frontend source (HTML + CSS + vanilla JS). Supports Web, Electron (`body.app-desktop`), Mobile/Capacitor (`body.app-mobile`), Light & Dark (`body.theme-dark`), and offline fallback (`SERVER_MODE = false`).
- `scripts/assemble.py` — Compiles `src/index_template.html` -> `index.html`, injects `VERSION` (`{{APP_VERSION}}`) and brand data URIs, and checks JS syntax.
- `VERSION` — Single source of truth for the current `OpenProductDB` semantic version (starting at `0.0.1`).
- `logo-mark.png`, `logo-full.png`, `app-icon.png` — Default OpenProductDB brand assets embedded at build time.
- `fonts/` — Bundled SIL OFL 1.1 font subsets (`NotoSansSC-subset.woff2`, `NotoSerifSC-subset.woff2`, `NotoSansMono-subset.woff2`) and `OFL.txt`. Served via whitelisted `/fonts/*` route; also included in `desktop-app/package.json` `extraResources` as `server/fonts`.
- `assets/` — Bundled MIT-licensed `@zxing/browser` UMD (`zxing-browser.min.js`, `ZXING-LICENSE.txt`) for offline photo barcode decoding on LAN HTTP. Served via whitelisted `/assets/*` route; included in `desktop-app/package.json` `extraResources` as `server/assets`.
- `desktop-app/` — Electron wrapper (`main.js`, `preload.js`, `mode-dialog.html`, `package.json`) with UDP host discovery. App icons: `desktop-app/icon.png` (macOS standard 10% margin), `desktop-app/icon-win.png` + `desktop-app/build/icon-win.ico` (Windows/Linux full-bleed, 7 ICO sizes) — see `docs/UI-GUIDELINES.md` §1 before changing any icon.
- `mobile-app/` — Capacitor Android app & iOS PWA entry (`capacitor.config.json`, `www/`, `android/`, `package.json`).
- `docs/DEPLOYMENT.md`, `docs/UI-GUIDELINES.md`, `Dockerfile`, `docker-compose.yml`, `start.sh`, `start.bat`, `install-*.sh/.bat` — Deployment, UI/icon/modal/login specification, autostart scripts.

---

## 3. Build, Run & Test Commands

### Frontend build & syntax check
```bash
python3 scripts/assemble.py
```

### Run server locally
```bash
node server.js
# or custom port
PORT=9000 node server.js
```

### Isolated smoke / API testing (mandatory isolation)
Always pass temporary `DATA_DIR`, `BACKUP_DIR`, `STORAGE_CONFIG_FILE`, a non-default `PORT`, and `DISABLE_DISCOVERY=1` so repository `data/` and `backups/` stay untouched:
```bash
PORT=18089 DATA_DIR=/tmp/opdb_test_data BACKUP_DIR=/tmp/opdb_test_bak DISABLE_DISCOVERY=1 node server.js
```
Clean up `/tmp/opdb_test_*` immediately after tests finish.

### Client packaging
- Desktop (Electron):
  ```bash
  cd desktop-app && npm install && npm run dist:mac   # or npm run dist:win
  ```
- Mobile (Capacitor Android):
  ```bash
  cd mobile-app && npm install && npm run sync
  ```

---

## 4. Architecture & Coding Conventions

### Product & Multi-SKU Keying
- Composite key rule (`recordKeyOf`): `产品货号::SKU号` when `SKU号` is present, otherwise `产品货号`.
- `meta.productExt`, audit logs, purchase orders, and UI selection sets rely on this key. Use `findRecordByKey` on the server and `findRecord` / `recordKeyOf` on the client rather than assuming `产品货号` alone is unique.

### Shared Business Logic (REST + MCP Parity)
- Core mutations in `server.js` (`doCreateProduct`, `doUpdateProduct`, `doDeleteProduct`, `doBatchImportProducts`, `doAdjustInventory`, `doCreateOrder`, `doCreateSupplier`) are shared by `/api/*` endpoints and `/mcp` tools (`runMcpTool`).
- Keep validation, `hasPerm(user, perm)` RBAC checks, image localization (`localizeRecordImages`), and `appendAudit` inside these shared functions so REST and AI Agent behavior never diverge.
- When `user._viaAi` is true, `actorLabel(user)` tags audit entries with `· AI[<label>]`.

### Authentication, Permissions & Public Routes
- Public routes before `authFromReq` are strictly minimal: `/`, `/index.html`, `/manifest.webmanifest`, `/favicon.ico`, `/logo-*.png`, `/app-icon.png`, `/fonts/*` and `/assets/*` (whitelist only, path traversal blocked), `/uploads/*`, `/data/uploads/*`, `/api/health`, `/api/client-packages`, `/api/client-packages/download/*` (whitelist IDs from `client-packages/` only, path traversal blocked), `/api/brand`, `/api/auth/has-admin`, `/api/auth/register-admin`, `/api/login`, `/api/login/token`, `/api/openapi.json`, `/api/ai/skill.md`, `/api/ai/bridge.js`.
- Never expose `data/*.json`, `backups/`, `storage-config.json`, or `scripts/` via HTTP.
- All protected endpoints must validate `authFromReq(req, url)` and appropriate `hasPerm(...)` / `normalizeRoleId(user.role) === "admin"` checks.
- Employee AI keys (`sk_opdb_...`) resolve permissions dynamically from the bound account's current role.

### Dual-Mode Frontend (`SERVER_MODE` vs Offline)
- `src/index_template.html` runs both connected to `server.js` (`SERVER_MODE = true`) and as a standalone offline preview (`SERVER_MODE = false` using `localStorage`).
- Use existing store helpers (`saveMetaStore()`, `getAdapter()`, `api(...)`) rather than inventing separate storage calls.
- Any UI added to `src/index_template.html` should respect `body.theme-dark`, desktop layout (`body.app-desktop`), and mobile responsive breakpoints (`<= 920px` / `<= 640px` / `body.app-mobile`).

### Enterprise Profile & Brand Logos
- `meta.company` stores company header fields and `logos` (1–5 images, sanitized by `normalizeCompany` / `normalizeCompanyLogos` in `server.js`).
- `GET /api/brand` exposes only `{ name, enName, logos }` for pre-login UI rendering.
- `matchBrandLogos` and `applyBrandLogos` in `src/index_template.html` automatically map uploaded logos across `mark` (sidebar/favicon), `full_light`, `full_dark`, `print` (PO & credit-bill A4 headers), and `hero` (login/splash). When referencing uploaded relative paths in isolated print iframes, wrap with `resolveAssetUrl(...)`.

### Persistence & Real-Time Sync
- Always write JSON files using `writeJsonAtomic(file, obj)` in `server.js`.
- Mutating `products`, `meta`, `orders`, or `accounts` triggers `broadcastChange(scope)` over SSE (`/api/events`).

---

## 5. Verification Checklist Before Finishing

1. Do NOT bump `VERSION` during development. Run `python3 scripts/assemble.py` to confirm `Built index.html`, `PASS: inline script`, and `PASS: server.js`.
2. If `server.js` routes, persistence, or data migration changed, run isolated Node smoke tests against a temporary `HOME`/`DATA_DIR`/`PORT` covering: fresh install, legacy `data/` migration, existing valid data never overwritten, empty-skeleton JSON (`[]`/`{}`) not blocking migration, external storage config (NAS), offline NAS, lost `.migrated` marker, and legacy standalone server path discovery. Clean up `/tmp` artifacts afterwards. Syntax checks alone are NOT sufficient.
3. Verify no unintended runtime files (`data/`, `backups/`, `storage-config.json`) were created in the repository root.
4. Run `git status` and create one clear atomic `git commit` covering the completed logical change. Do not push or tag.

---

## 6. Delivery, Compliance & Repository Hard Rules

- **Local-first customer trust**: All customer data stays on the customer's own computer/NAS (`~/Documents/OpenProductDB Data` by default, externalized from the app install dir). Never host, upload, or transmit customer data. Never design an upgrade that requires the customer to manually back up/copy `data/`.
- **One update = all features**: `server.js` + `index.html` + `fonts/` are bundled into the desktop installer via `extraResources` and launched by the desktop app with `ELECTRON_RUN_AS_NODE=1` (do NOT hardcode `DATA_DIR` in `main.js`). Overwrite installs replace only the program directory and never touch the externalized data directory. Do not split server and client into two separate customer downloads.
- **Open-source fonts only**: Only SIL OFL 1.1 fonts (`Noto Sans SC`, `Noto Serif SC`, `Noto Sans Mono`, with `Source Han Sans SC` / `DejaVu Sans Mono` fallback). NEVER add proprietary system font names (`PingFang SC`, `SF Pro Text`, `Hiragino Sans GB`, `Microsoft YaHei`, `Songti SC`, `SimSun`, `STSong`, `Menlo`, `SFMono-Regular`, `-apple-system`, `BlinkMacSystemFont`, `Avenir`, `Helvetica`, `Arial`) to CSS, print templates, or Canvas `ctx.font`. Keep `fonts/OFL.txt` and README license section in sync.
- **CI before release**: Run GitHub Actions (`Build Multi-OS Installers`) on the development branch until all 5 platforms pass. Release tag is created only after CI + real-machine acceptance (old data -> overwrite install -> new layout + data intact).
- **No unilateral external actions**: Do not switch repository visibility to Public, do not push, do not create tags or Releases, and do not write unconfirmed visual assets (Logo / palette / avatar) into project docs or memory without explicit user approval. One-time tokens must never be written to any config, script, or log.
