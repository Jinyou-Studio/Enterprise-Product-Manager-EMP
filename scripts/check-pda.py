#!/usr/bin/env python3
"""CI gate: verify the vendor-neutral PDA client is intact and built."""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

REQUIRED = {
    "mobile-app/android/app/src/main/java/com/emp/app/EmpPdaBridge.java": [
        "com.symbol.datawedge.api.RESULT_ACTION", "decoded_string",
        "softScan", "setKeepAwake", "onKey", "setScanActions", "getDeviceInfo",
    ],
    "mobile-app/android/app/src/main/java/com/emp/app/MainActivity.java": [
        "new EmpPdaBridge", "addJavascriptInterface(pdaBridge, \"EMPPda\")",
        "dispatchKeyEvent", "public void onDestroy",
    ],
    "mobile-app/android/app/src/main/AndroidManifest.xml": [
        "android.permission.VIBRATE",
    ],
    "mobile-app/www/index.html": ["pdaModeBox", "app=pda", "emp_pda_mode"],
    "src/app.ts": [
        "EMP_PDA_DISPATCH", "pdaHandleBarcode", "pdaRunKeyAction",
        "renderPdaSettings", "app-pda", "EMP_PDA_DISPATCH",
    ],
    "src/index_template.html": [
        "pdaOverlay", "pdaKeyMap", "pdaDeviceInfo", "mMePdaBtn",
    ],
    "index.html": [
        "pdaOverlay", "EMP_PDA_DISPATCH", "pdaHandleBarcode",
    ],
    "docs/PDA.md": ["键盘楔", "DataWedge", "按键映射"],
}


def main():
    errors = []
    for rel, needles in REQUIRED.items():
        path = os.path.join(ROOT, rel)
        if not os.path.isfile(path):
            print("FAIL: missing " + rel)
            errors.append(rel)
            continue
        with open(path, "r", encoding="utf-8") as f:
            text = f.read()
        missing = [n for n in set(needles) if n not in text]
        print(("PASS: " if not missing else "FAIL: ") + rel +
              ("" if not missing else " missing " + ", ".join(missing)))
        if missing:
            errors.append(rel)
    print("\nPDA client gate: " + ("FAIL (" + str(len(errors)) + ")" if errors else "PASS"))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
