#!/usr/bin/env bash
# Build the HarmonyOS NEXT (HUAWEI) HAP for EMP.
#
# Requires DevEco Studio 5.0+ with HarmonyOS SDK API 12 and hvigorw available
# on PATH, in ./hvigorw (DevEco generates it), or via DEVECO_HOME.
# Without DevEco, open harmony-app/ in DevEco Studio and use Build > Build Hap(s).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
python3 "$ROOT/scripts/prepare-harmony.py"
python3 "$ROOT/scripts/check-version.py"

cd "$ROOT/harmony-app"
HVIGOR=""
if command -v hvigorw >/dev/null 2>&1; then
  HVIGOR="hvigorw"
elif [ -x "./hvigorw" ]; then
  HVIGOR="./hvigorw"
elif [ -n "${DEVECO_HOME:-}" ] && [ -x "$DEVECO_HOME/tools/hvigor/bin/hvigorw" ]; then
  HVIGOR="$DEVECO_HOME/tools/hvigor/bin/hvigorw"
fi

if [ -z "$HVIGOR" ]; then
  echo "hvigorw not found; cannot produce a signed HAP in this environment." >&2
  echo "Open harmony-app/ with DevEco Studio 5.0+, then Build > Build Hap(s)." >&2
  exit 2
fi

"$HVIGOR" clean assembleHap --mode module -p product=default -p buildMode=release --no-daemon

VER="$(tr -d '[:space:]' < "$ROOT/VERSION")"
mkdir -p "$ROOT/dist"
cp entry/build/default/outputs/default/*.hap "$ROOT/dist/"
echo "Built HarmonyOS HAP for EMP ${VER} in ${ROOT}/dist"
