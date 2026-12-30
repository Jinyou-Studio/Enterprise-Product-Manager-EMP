import base64
import json
import os
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tpl_path = os.path.join(ROOT, "src", "index_template.html")
out_path = os.path.join(ROOT, "index.html")
app_js_path = os.path.join(ROOT, "src", "app.js")
frontend_tsconfig = os.path.join(ROOT, "tsconfig.frontend.json")
mark_path = os.path.join(ROOT, "emp-logo-mark.png")
full_path = os.path.join(ROOT, "emp-logo-light.png")
full_dark_path = os.path.join(ROOT, "emp-logo-dark.png")
ver_path = os.path.join(ROOT, "VERSION")
geo_cn_path = os.path.join(ROOT, "geo-cn.json")
LAN_PROTOCOL_FILE = os.path.join(ROOT, "shared", "lan-protocol.json")

app_version = "0.0.1"
if os.path.exists(ver_path):
    with open(ver_path, "r", encoding="utf-8") as vf:
        app_version = vf.read().strip() or "0.0.1"

node_bin = shutil.which("node")
tsc_js = os.path.join(ROOT, "node_modules", "typescript", "bin", "tsc")
tsc_bin = shutil.which("tsc") or os.path.join(ROOT, "node_modules", ".bin", "tsc")
# Prefer running the TypeScript compiler through `node` so the build works on
# Windows too, where node_modules/.bin/tsc is a POSIX shell script that cannot
# be launched directly by subprocess/CreateProcess.
if node_bin and os.path.exists(tsc_js):
    tsc_cmd = [node_bin, tsc_js]
elif os.path.exists(tsc_bin):
    tsc_cmd = [tsc_bin]
else:
    print("FAIL: TypeScript compiler not found; run npm install first")
    sys.exit(1)

# Compile src/app.ts -> src/app.js (strict TypeScript frontend source of truth)
res = subprocess.run(tsc_cmd + ["-p", frontend_tsconfig], capture_output=True, text=True)
if res.returncode != 0:
    print("FAIL: frontend TypeScript compilation")
    print(res.stdout)
    print(res.stderr)
    sys.exit(res.returncode)
geo_cn_json = "{}"
if os.path.exists(geo_cn_path):
    with open(geo_cn_path, "r", encoding="utf-8") as gf:
        geo_cn_json = gf.read().strip() or "{}"

with open(app_js_path, "r", encoding="utf-8") as f:
    app_script = f.read().rstrip("\r\n").replace("__EMP_CN_GEO_JSON__", geo_cn_json)
os.remove(app_js_path)

with open(tpl_path, "r", encoding="utf-8") as f:
    html = f.read()

def data_uri(path: str) -> str:
    with open(path, "rb") as f:
        return "data:image/png;base64," + base64.b64encode(f.read()).decode("ascii")

mark_uri = data_uri(mark_path)
full_uri = data_uri(full_path)
full_dark_uri = data_uri(full_dark_path)

assert "{{APP_SCRIPT}}" in html, "Missing {{APP_SCRIPT}}"
assert "{{LOGO_MARK_DATA_URI}}" in html, "Missing {{LOGO_MARK_DATA_URI}}"
assert "{{LOGO_FULL_DATA_URI}}" in html, "Missing {{LOGO_FULL_DATA_URI}}"
assert "{{APP_VERSION}}" in html, "Missing {{APP_VERSION}}"
assert "{{LAN_PROTOCOL_JSON}}" in html, "Missing {{LAN_PROTOCOL_JSON}}"
with open(LAN_PROTOCOL_FILE, "r", encoding="utf-8") as pf:
    lan_protocol_json = pf.read().strip()
assert json.loads(lan_protocol_json)["protocolVersion"] == 1, "Invalid lan-protocol.json"

replacements = (
    ("{{LOGO_MARK_DATA_URI}}", mark_uri),
    ("{{LOGO_FULL_DATA_URI}}", full_uri),
    ("{{LOGO_FULL_DARK_DATA_URI}}", full_dark_uri),
    ("{{APP_VERSION}}", app_version),
    ("{{LAN_PROTOCOL_JSON}}", lan_protocol_json),
)
assembled = html
for key, value in replacements:
    assembled = assembled.replace(key, value)
assembled = assembled.replace("{{APP_SCRIPT}}", app_script)
# app_script is inserted after the template-level replacements above, so it must
# resolve its own asset placeholders (BRAND_ASSETS) as well.
for key, value in replacements:
    assembled = assembled.replace(key, value)
assert not re.search(r"\{\{[A-Z0-9_]+\}\}", assembled), "Unresolved template placeholder in index.html"

with open(out_path, "w", encoding="utf-8") as f:
    f.write(assembled)

print(f"Built index.html ({len(assembled)} bytes)")

scripts = re.findall(r"<script[^>]*>([\s\S]*?)</script>", assembled)
assert scripts, "No inline script found"

if node_bin:
    import tempfile

    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tf:
        tf.write(scripts[-1])
        js_tmp = tf.name
    try:
        for label, target in [("inline script", js_tmp), ("server.js", os.path.join(ROOT, "server.js"))]:
            res = subprocess.run([node_bin, "--check", target], capture_output=True, text=True)
            if res.returncode != 0:
                print("FAIL:", label)
                print(res.stderr)
                sys.exit(res.returncode)
            print("PASS:", label)
    finally:
        if os.path.exists(js_tmp):
            os.remove(js_tmp)
else:
    print("WARN: node not found in PATH; skipped JS syntax check")
