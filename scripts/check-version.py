#!/usr/bin/env python3
"""Verify every version-bearing file matches the repository VERSION file.

Used locally and in CI before any platform installer is built, so a release can
never ship mixed version numbers across desktop / mobile / HarmonyOS packages.
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(rel):
    with open(os.path.join(ROOT, rel), "r", encoding="utf-8") as f:
        return f.read()


def version_code(ver):
    major, minor, patch = (int(x) for x in ver.split("."))
    return major * 10000 + minor * 100 + patch


def main():
    ver = read("VERSION").strip()
    if not re.fullmatch(r"\d+\.\d+\.\d+", ver):
        print("FAIL: VERSION is not semantic (x.y.z): " + ver)
        return 1
    code = version_code(ver)
    errors = []

    def check(label, ok):
        print(("PASS: " if ok else "FAIL: ") + label)
        if not ok:
            errors.append(label)

    for rel in ("package.json", "desktop-app/package.json", "mobile-app/package.json",
                "package-lock.json", "desktop-app/package-lock.json", "mobile-app/package-lock.json"):
        try:
            data = json.loads(read(rel))
            check(rel + " version", data.get("version") == ver)
        except (OSError, ValueError) as exc:
            check(rel + " version (" + str(exc) + ")", False)

    check("index.html brand version", ("EMP v" + ver) in read("index.html"))
    check("index.html curVer", ('var curVer = "' + ver + '"') in read("index.html"))
    check("mobile-app/www/index.html", ("v" + ver + " · EMP") in read("mobile-app/www/index.html"))

    gradle = read("mobile-app/android/app/build.gradle")
    check("Android versionName", ('versionName "' + ver + '"') in gradle)
    check("Android versionCode", ("versionCode " + str(code)) in gradle)

    app_json5 = read("harmony-app/AppScope/app.json5")
    check("HarmonyOS versionName", ('"versionName": "' + ver + '"') in app_json5)
    check("HarmonyOS versionCode", ('"versionCode": ' + str(code)) in app_json5)
    check("HarmonyOS package version", ('"version": "' + ver + '"') in read("harmony-app/oh-package.json5"))

    print("\nVersion: " + ver + " (versionCode " + str(code) + ")")
    if errors:
        print("FAIL: " + str(len(errors)) + " version mismatch(es)")
        return 1
    print("PASS: all version files are consistent")
    return 0


if __name__ == "__main__":
    sys.exit(main())
