#!/bin/bash
# Sal's body, everything from text, with one command (from the repo's root):
#
#   bash pipeline/blender/sal/make_body.sh            everything: both levels, stills, action strips, sheets (MEASURED Dec 2: 6 min 47 s with 79 performances; see HANDOVER.md for the last time)
#   bash pipeline/blender/sal/make_body.sh quick      the two files and the checks only, no pictures (MEASURED Dec 2: 1 min 18 s)
#
# Reads config/showcase.json, pipeline/blender/sal/body.json, actions.json, and (read only) sal.json and the head's
# file. Writes out/work/sal/ (git-ignored). Needs Blender: bash pipeline/blender/install.sh
# Needs the head's starting file: bash pipeline/blender/look/fetch_templates.sh (step 0 below runs it when it is missing).
# Needs copies of the approved pictures for the sheets; they are made here, the originals are only read.
set -euo pipefail
cd "$(dirname "$0")/../../.."
BL=.tools/blender/blender
HERE=pipeline/blender/sal
OUT=out/work/sal
HEAD=out/work/look/ict_facekit
MODE="${1:-all}"
run() { "$BL" --background --factory-startup --python "$HERE/build_body.py" -- config/showcase.json "$HERE/body.json" "$OUT" "$@" 2>&1 | grep -E "RECORD|Error|Traceback|  File" || true; }

mkdir -p "$OUT/ref"
# the head (the head builder's script): built only when its file is missing; the body measures it, never changes it
# A fresh clone has no starting head: fetch it once with  bash pipeline/blender/look/fetch_templates.sh
# The script stops here when the head cannot be built, so that a body is never measured on sal.json's numbers unseen.
if [ ! -f "$HEAD/sal-head.film.glb" ]; then
  if [ ! -d .tools/templates/ICT-FaceKit ]; then
    bash pipeline/blender/look/fetch_templates.sh
  fi
  "$BL" --background --factory-startup --python pipeline/blender/look/build_head.py -- config/showcase.json Sal ict_facekit "$HEAD" --export | tail -2
fi
if [ ! -f "$HEAD/sal-head.film.glb" ]; then
  echo "STOP: the head file $HEAD/sal-head.film.glb could not be built. Run: bash pipeline/blender/look/fetch_templates.sh  and read the error above." >&2
  exit 1
fi
# copies of the approved pictures (never the originals)
python3 - <<'PY'
import json, os, shutil
c = json.load(open('config/showcase.json'))
for k in ('P1', 'L', 'V1', 'T', 'F1'):
    src = c['keys'][k]['file']
    dst = f'out/work/sal/ref/{k}.png'
    if os.path.exists(src) and not os.path.exists(dst):
        shutil.copyfile(src, dst)
PY
# the same input must give the same file: the film file is built a second time and the two sha256 are kept
# (the record too, since Dec 2, 2026: it holds no time; in the full build the first record is the run with the pictures)
same() {
  local first second rfirst rsecond
  first=$(sha256sum "$OUT/sal-body.film.glb" | cut -d' ' -f1)
  rfirst=$(sha256sum "$OUT/record.seated.film.json" | cut -d' ' -f1)
  run --pose=seated --level=film --export --actions=$HERE/actions.json > /dev/null
  second=$(sha256sum "$OUT/sal-body.film.glb" | cut -d' ' -f1)
  rsecond=$(sha256sum "$OUT/record.seated.film.json" | cut -d' ' -f1)
  echo "{\"first\": \"$first\", \"second\": \"$second\", \"recordFirst\": \"$rfirst\", \"recordSecond\": \"$rsecond\"}" > "$OUT/same.json"
  cat "$OUT/same.json"
}
if [ "$MODE" = quick ]; then
  run --pose=seated --level=film --export --actions=$HERE/actions.json
  run --pose=seated --level=rough --export --actions=$HERE/actions.json
  same
  exit 0
fi
run --pose=standing --level=film --stills
run --pose=seated --level=film --export --stills --strips --samples=12 --actions=$HERE/actions.json
run --pose=seated --level=rough --export --actions=$HERE/actions.json
# the other seat number (0.10, the first try), for the six numbers of the V1 measure: stills only, no file
run --pose=seated --level=film --stills --hipAboveSeat=0.1 --actions=$HERE/actions.json
python3 $HERE/outline.py $OUT | head -8
python3 $HERE/shares.py $OUT > $OUT/shares.txt
python3 $HERE/eyes_v1.py $OUT > /dev/null
python3 $HERE/frame_v1.py $OUT > /dev/null
python3 $HERE/make_sheets.py $OUT body
python3 $HERE/make_sheets.py $OUT actions
python3 $HERE/make_sheets.py $OUT seat_p1      # Sal from the seat beside the copy of P1 (for the men's card)
python3 $HERE/rule_sheet.py $OUT            # the one rule of shares.py drawn on both pictures, and the close pair (collar and knot)
same
# the record of what was measured, written from the records of this build
python3 $HERE/results.py $OUT
ls -la $OUT/*.glb $OUT/sheets
