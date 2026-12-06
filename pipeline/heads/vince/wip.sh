#!/usr/bin/env bash
# Vince's head: two quick stills from the commit that is checked out, for the lead between passes.
#   bash pipeline/heads/vince/wip.sh <proof folder name under pipeline/look/bench> [samples]
# Commit the code first; the stills' records name that commit. Two render processes, no more.
set -euo pipefail
cd "$(dirname "$0")/../../.."
NAME="${1:?proof folder name}"; SAMPLES="${2:-16}"
WORK=out/work/vince_head; SHEETS=/tmp/vince_head_sheets; BL=.tools/blender/blender
mkdir -p "$WORK" "$SHEETS"
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
cp "references/approved/VR Poker - R4 P2 - 2400x1792.png" "$SHEETS/P2.png"
[ -f "$WORK/warped.npz" ] || python3 pipeline/heads/vince/build_geometry.py "$WORK" > "$WORK/build.log"
python3 pipeline/heads/vince/finish_head.py "$WORK" > "$WORK/finish.log"
rm -rf "$WORK/wip_a" "$WORK/wip_b"
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/wip_a" out/work/vince/vince-body.film.glb "$SAMPLES" front > "$WORK/wip_a.log" 2>&1 &
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/wip_b" out/work/vince/vince-body.film.glb "$SAMPLES" side > "$WORK/wip_b.log" 2>&1 &
wait
python3 pipeline/heads/vince/wip_stills.py "$WORK" "$WORK/wip_a" "$WORK/wip_b" "$SHEETS/F2.png" "$SHEETS/P2.png" "pipeline/look/bench/$NAME/wip"
