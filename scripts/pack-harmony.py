#!/usr/bin/env python3
"""Package the prepared HarmonyOS DevEco project as a CI/release artifact."""
import os
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HARMONY = os.path.join(ROOT, "harmony-app")
SKIP_DIRS = {".git", ".hvigor", ".idea", "oh_modules", "build", "dist"}


def main():
    with open(os.path.join(ROOT, "VERSION"), "r", encoding="utf-8") as f:
        ver = f.read().strip()
    connect = os.path.join(HARMONY, "entry", "src", "main", "resources", "rawfile", "connect.html")
    if not os.path.isfile(connect):
        print("FAIL: rawfile/connect.html missing; run prepare-harmony.py first")
        return 1

    out_dir = os.path.join(ROOT, "dist")
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, "EMP-" + ver + "-harmonyos-project.zip")
    count = 0
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as zf:
        for base, dirs, files in os.walk(HARMONY):
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
            for name in sorted(files):
                path = os.path.join(base, name)
                zf.write(path, os.path.relpath(path, HARMONY))
                count += 1
    print("Built " + out + " (" + str(count) + " files, " + str(os.path.getsize(out)) + " bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
