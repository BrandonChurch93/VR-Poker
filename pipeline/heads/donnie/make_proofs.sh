#!/usr/bin/env bash
# Proofs of Donnie's head from the commit that is checked out, with nothing changed.
#   bash pipeline/heads/donnie/make_proofs.sh pipeline/look/bench/donnie_head_pass2 [/tmp/ref]
# Refuses to run on a tree with changes. Renders with two processes at most. The model sheets are read
# from copies in the second argument's folder (never from references/approved).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
OUT="$1"; SHEETS="${2:-/tmp/ref}"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then echo "tree has changes: commit first" >&2; exit 1; fi
B=.tools/blender/blender
H=pipeline/heads/donnie
W=out/work/donnie_head/proofs_$(git rev-parse --short HEAD)
mkdir -p "$W" "$OUT"
HEAD_BASE=public/assets/men/donnie-head
$B --background --python $H/render_proofs.py -- --head $HEAD_BASE.film --out "$W" --views front,side,threequarter,blink_side,preset_neutral,preset_open_laugh,tongue_front,tongue_threequarter,tongue_side,mouth_smile --threads 2 > "$W/render_a.log" 2>&1 &
A=$!
$B --background --python $H/render_proofs.py -- --head $HEAD_BASE.film --out "$W" --views open_front,open_threequarter,blink_front,preset_scowl,preset_side_eye,mouth_funnel,mouth_pucker,mouth_upperup,mouth_left,mouth_jawopen --threads 2 > "$W/render_b.log" 2>&1 &
C=$!
wait $A; wait $C
python3 $H/compose_proofs.py --renders "$W" --sheets "$SHEETS" --out "$OUT"
$B --background --python $H/metrics.py -- --head $HEAD_BASE --record $H/build_record.json --out "$OUT/metrics.json" 2>&1 | grep -E "METRICS|Traceback|Error" | cut -c1-300
test -z "$(git status --porcelain --untracked-files=no)" || { echo "tree changed while rendering" >&2; exit 1; }
echo "proofs in $OUT from $(git rev-parse HEAD)"
