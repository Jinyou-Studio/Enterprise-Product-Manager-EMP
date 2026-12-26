# AGENTS.md — OpenProductDB

Guidelines for AI coding agents working in `/Users/leemacbookpro/Documents/Antigravity/OpenProductDB`.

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
5. **Commit on every modification**: Every time this project is modified, make a `git commit` after verifying the build/tests pass (and before committing, check `git status` to ensure no runtime `data/`, `backups/`, or `storage-config.json` files are staged).
6. **Versioning (`V0.0.1` upward)**: The project version starts at `0.0.1` (stored in root `VERSION` as the single source of truth for `server.js` and `scripts/assemble.py`). Every development iteration must bump the version (`0.0.1` -> `0.0.2` -> `0.0.3`, etc.): update `VERSION` (and keep `desktop-app/package.json`, `desktop-app/main.js`, `mobile-app/package.json`, `mobile-app/www/index.html`, and Android manifests/Gradle in sync when client wrappers change), rebuild `index.html` via `python3 scripts/assemble.py`, and include the version bump in the `git commit`.

---

## 2. Repository Map

- `server.js` — Single-file Node.js server (HTTP API, static `index.html` & `/data/uploads/`, SSE `/api/events`, Streamable HTTP MCP `/mcp`, OpenAPI `/api/openapi.json`, UDP `41234` LAN discovery, atomic JSON writes via `writeJsonAtomic`, daily `.zip` snapshots).
- `src/index_template.html` — Single-page frontend source (HTML + CSS + vanilla JS). Supports Web, Electron (`body.app-desktop`), Mobile/Capacitor (`body.app-mobile`), Light & Dark (`body.theme-dark`), and offline fallback (`SERVER_MODE = false`).
- `scripts/assemble.py` — Compiles `src/index_template.html` -> `index.html`, injects `VERSION` (`{{APP_VERSION}}`) and brand data URIs, and checks JS syntax.
- `VERSION` — Single source of truth for the current `OpenProductDB` semantic version (starting at `0.0.1`).
- `logo-mark.png`, `logo-full.png`, `app-icon.png` — Default OpenProductDB brand assets embedded at build time.
- `desktop-app/` — Electron wrapper (`main.js`, `preload.js`, `mode-dialog.html`, `package.json`) with UDP host discovery.
- `mobile-app/` — Capacitor Android app & iOS PWA entry (`capacitor.config.json`, `www/`, `android/`, `package.json`).
- `docs/DEPLOYMENT.md`, `Dockerfile`, `docker-compose.yml`, `start.sh`, `start.bat`, `install-*.sh/.bat` — Deployment & autostart scripts.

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
- Public routes before `authFromReq` are strictly minimal: `/`, `/index.html`, `/manifest.webmanifest`, `/favicon.ico`, `/logo-*.png`, `/app-icon.png`, `/uploads/*`, `/data/uploads/*`, `/api/health`, `/api/brand`, `/api/auth/has-admin`, `/api/auth/register-admin`, `/api/login`, `/api/login/token`, `/api/openapi.json`, `/api/ai/skill.md`, `/api/ai/bridge.js`.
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

1. Bump `VERSION` (if performing a development change) and run `python3 scripts/assemble.py` to confirm `Built index.html`, `PASS: inline script`, and `PASS: server.js`.
2. If `server.js` routes or persistence changed, run an isolated Node smoke test against a temporary `DATA_DIR`/`PORT` and clean up `/tmp` artifacts afterwards.
3. Verify no unintended runtime files (`data/`, `backups/`, `storage-config.json`) were created in the repository root.
4. Run `git status` and create a clear `git commit` covering the changes made in this modification.
