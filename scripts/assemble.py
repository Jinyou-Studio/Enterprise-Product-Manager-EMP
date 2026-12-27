import base64
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tpl_path = os.path.join(ROOT, "src", "index_template.html")
out_path = os.path.join(ROOT, "index.html")
mark_path = os.path.join(ROOT, "logo-mark.png")
full_path = os.path.join(ROOT, "logo-full.png")
ver_path = os.path.join(ROOT, "VERSION")
geo_cn_path = os.path.join(ROOT, "geo-cn.json")

app_version = "0.0.1"
if os.path.exists(ver_path):
    with open(ver_path, "r", encoding="utf-8") as vf:
        app_version = vf.read().strip() or "0.0.1"

with open(tpl_path, "r", encoding="utf-8") as f:
    html = f.read()

with open(mark_path, "rb") as f:
    mark_uri = "data:image/png;base64," + base64.b64encode(f.read()).decode("ascii")
with open(full_path, "rb") as f:
    full_uri = "data:image/png;base64," + base64.b64encode(f.read()).decode("ascii")

geo_cn_json = "{}"
if os.path.exists(geo_cn_path):
    with open(geo_cn_path, "r", encoding="utf-8") as gf:
        geo_cn_json = gf.read().strip() or "{}"

assert "{{LOGO_MARK_DATA_URI}}" in html, "Missing {{LOGO_MARK_DATA_URI}}"
assert "{{LOGO_FULL_DATA_URI}}" in html, "Missing {{LOGO_FULL_DATA_URI}}"
assert "{{APP_VERSION}}" in html, "Missing {{APP_VERSION}}"
assert "{{CN_GEO_JSON}}" in html, "Missing {{CN_GEO_JSON}}"

assembled = (
    html.replace("{{LOGO_MARK_DATA_URI}}", mark_uri)
    .replace("{{LOGO_FULL_DATA_URI}}", full_uri)
    .replace("{{APP_VERSION}}", app_version)
    .replace("{{CN_GEO_JSON}}", geo_cn_json)
)

with open(out_path, "w", encoding="utf-8") as f:
    f.write(assembled)

print(f"Built index.html ({len(assembled)} bytes)")

scripts = re.findall(r"<script[^>]*>([\s\S]*?)</script>", assembled)
assert scripts, "No inline script found"

node_bin = shutil.which("node") or "/Users/leemacbookpro/.real/.bin/node/bin/node"
if os.path.exists(node_bin):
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
