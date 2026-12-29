#!/usr/bin/env python3
"""Validate the HarmonyOS NEXT project before packaging it as a CI artifact."""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HARMONY = os.path.join(ROOT, "harmony-app")

REQUIRED = (
    "AppScope/app.json5",
    "AppScope/resources/base/element/string.json",
    "AppScope/resources/base/media/app_icon.png",
    "build-profile.json5",
    "hvigorfile.ts",
    "hvigor/hvigor-config.json5",
    "oh-package.json5",
    "entry/build-profile.json5",
    "entry/hvigorfile.ts",
    "entry/oh-package.json5",
    "entry/src/main/module.json5",
    "entry/src/main/ets/entryability/EntryAbility.ets",
    "entry/src/main/ets/pages/Index.ets",
    "entry/src/main/resources/base/element/string.json",
    "entry/src/main/resources/base/element/color.json",
    "entry/src/main/resources/base/profile/main_pages.json",
    "entry/src/main/resources/base/media/app_icon.png",
    "entry/src/main/resources/rawfile/connect.html",
)


def load(rel):
    with open(os.path.join(HARMONY, rel), "r", encoding="utf-8") as f:
        return f.read()


def main():
    ver = open(os.path.join(ROOT, "VERSION"), "r", encoding="utf-8").read().strip()
    for rel in REQUIRED:
        path = os.path.join(HARMONY, rel)
        if not os.path.isfile(path) or os.path.getsize(path) == 0:
            print("FAIL: missing or empty " + rel + " (run prepare-harmony.py first?)")
            return 1

    major, minor, patch = (int(x) for x in ver.split("."))
    code = major * 10000 + minor * 100 + patch
    app = json.loads(load("AppScope/app.json5"))["app"]
    assert app["bundleName"] == "com.emp.app", "bundleName mismatch"
    assert app["versionName"] == ver, "HarmonyOS versionName mismatch"
    assert app["versionCode"] == code, "HarmonyOS versionCode mismatch"

    mod = json.loads(load("entry/src/main/module.json5"))["module"]
    assert mod["abilities"][0]["name"] == "EntryAbility", "entry ability mismatch"
    perms = {p["name"] for p in mod["requestPermissions"]}
    assert "ohos.permission.INTERNET" in perms, "INTERNET permission missing"
    assert json.loads(load("entry/src/main/resources/base/profile/main_pages.json"))["src"] == ["pages/Index"]

    index_ets = load("entry/src/main/ets/pages/Index.ets")
    assert "$rawfile('connect.html')" in index_ets, "Web shell does not load connect.html"
    assert "domStorageAccess(true)" in index_ets, "domStorage must be enabled"

    connect = load("entry/src/main/resources/rawfile/connect.html")
    assert "v" + ver + " · EMP" in connect, "connect.html version mismatch"
    assert "app=mobile" in connect, "connect.html must enter mobile layout"

    for rel in ("oh-package.json5", "entry/oh-package.json5"):
        pkg = json.loads(load(rel))
        assert pkg["version"] == ver, rel + " version mismatch"

    print("PASS: HarmonyOS project structure, permissions and version " + ver)
    return 0


if __name__ == "__main__":
    sys.exit(main())
