#!/usr/bin/env python3
"""Prepare the HarmonyOS DevEco project for packaging.

- Copies the mobile "connect to server" page into the HAP rawfile bundle.
- Keeps AppScope/app.json5 and oh-package.json5 aligned with VERSION.
- Validates that the web bundle carries the same version string.

The generated rawfile is intentionally NOT committed (it is derived from
mobile-app/www/index.html); run this script before opening DevEco Studio or
packaging the project. CI runs it in the HarmonyOS job.
"""
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HARMONY = os.path.join(ROOT, "harmony-app")


def read(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)


def version_code(ver):
    major, minor, patch = (int(x) for x in ver.split("."))
    return major * 10000 + minor * 100 + patch


def main():
    ver = read(os.path.join(ROOT, "VERSION")).strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", ver):
        print("FAIL: VERSION is not semantic (x.y.z): " + ver)
        return 1
    code = version_code(ver)

    src = os.path.join(ROOT, "mobile-app", "www", "index.html")
    rawfile_dir = os.path.join(HARMONY, "entry", "src", "main", "resources", "rawfile")
    os.makedirs(rawfile_dir, exist_ok=True)
    dst = os.path.join(rawfile_dir, "connect.html")
    connect = read(src)
    if ("v" + ver + " · EMP") not in connect:
        print("FAIL: mobile connect page does not carry version " + ver)
        return 1
    shutil.copyfile(src, dst)
    print("PASS: rawfile/connect.html (" + str(os.path.getsize(dst)) + " bytes)")

    app_json5 = os.path.join(HARMONY, "AppScope", "app.json5")
    text = read(app_json5)
    text, n1 = re.subn(r'"versionCode":\s*\d+', '"versionCode": ' + str(code), text)
    text, n2 = re.subn(r'"versionName":\s*"[^"]+"', '"versionName": "' + ver + '"', text)
    if n1 != 1 or n2 != 1:
        print("FAIL: could not sync AppScope/app.json5 version fields")
        return 1
    write(app_json5, text)
    print("PASS: AppScope/app.json5 -> " + ver + " (" + str(code) + ")")

    for rel in ("oh-package.json5", os.path.join("entry", "oh-package.json5")):
        oh_pkg = os.path.join(HARMONY, rel)
        text = read(oh_pkg)
        text, n3 = re.subn(r'"version":\s*"[^"]+"', '"version": "' + ver + '"', text, count=1)
        if n3 != 1:
            print("FAIL: could not sync " + rel + " version")
            return 1
        write(oh_pkg, text)
        print("PASS: " + rel + " -> " + ver)

    print("READY: " + ver + " HarmonyOS project at " + HARMONY)
    return 0


if __name__ == "__main__":
    sys.exit(main())
