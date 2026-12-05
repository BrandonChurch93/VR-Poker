#!/usr/bin/env bash
# Front and side of a head file with the head's own proof camera and light (render_proofs.py and shots.json,
# both unchanged), at 3 times the proofs' pixels to the millimetre. The only number that differs from
# shots.json is pxPerMm (times 3); it is changed in a copy written to /tmp at run time, not in the repo.
#   bash pipeline/look/bench/donnie_hair/tools/render3x.sh <head base or .glb> <out folder> [samples] [views]
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
HEADF="$1"; OUT="$2"; SAMPLES="${3:-72}"; VIEWS="${4:-front,side}"; export SCALE="${5:-3}"   # 5th: 1 for a quick look at the proofs' own 2 px/mm
mkdir -p "$OUT"
python3 - "$OUT" <<'PY'
import json, sys
s = json.load(open("pipeline/heads/donnie/shots.json"))
import os; s["pxPerMm"] = s["pxPerMm"] * int(os.environ["SCALE"])
json.dump(s, open(sys.argv[1] + "/shots3x.json", "w"))
PY
.tools/blender/blender --background --python pipeline/heads/donnie/render_proofs.py -- --shots "$OUT/shots3x.json" --head "$HEADF" --out "$OUT" --views "$VIEWS" --threads 4 --samples "$SAMPLES" > "$OUT/render.log" 2>&1
grep RENDERED "$OUT/render.log"
