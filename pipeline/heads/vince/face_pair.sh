#!/usr/bin/env bash
# Vince's faces, one fault a commit: each face of presets.json before and after, beside F2's own panel.
#   bash pipeline/heads/vince/face_pair.sh <first 8 of the commit before, or "none"> [samples] [faces...]
# Commit the code first; the stills' records name that commit and the commit the "before" still was made from.
# Every run keeps its stills in out/work/vince_head/pair/<first 8 of the commit>/, where the next run finds its "before".
# Two render processes, no more. The sheet is copied to /tmp first; nothing reads references/approved after that.
set -euo pipefail
cd "$(dirname "$0")/../../.."
BEFORE="${1:?the commit before (first 8) or none}"; SAMPLES="${2:-32}"; shift; shift || true
FACES=("$@"); [ ${#FACES[@]} -gt 0 ] || FACES=(laugh scowl sideEye smile)
WORK=out/work/vince_head; SHEETS=/tmp/vince_head_sheets; BL=.tools/blender/blender
NOW="$(git rev-parse HEAD)"; KEEP="$WORK/pair/${NOW:0:8}"
mkdir -p "$WORK" "$SHEETS" "$KEEP"
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
[ -f "$WORK/warped.npz" ] || python3 pipeline/heads/vince/build_geometry.py "$WORK" > "$WORK/build.log"
python3 pipeline/heads/vince/finish_head.py "$WORK" > "$WORK/finish.log"
A=(); B=(); i=0
for f in "${FACES[@]}"; do if [ $((i % 2)) -eq 0 ]; then A+=("preset_$f"); else B+=("preset_$f"); fi; i=$((i + 1)); done
rm -rf "$WORK/pair_a" "$WORK/pair_b"
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/pair_a" out/work/vince/vince-body.film.glb "$SAMPLES" "${A[@]}" > "$WORK/pair_a.log" 2>&1 &
if [ ${#B[@]} -gt 0 ]; then
  $BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/pair_b" out/work/vince/vince-body.film.glb "$SAMPLES" "${B[@]}" > "$WORK/pair_b.log" 2>&1 &
fi
wait
python3 pipeline/heads/vince/face_pair.py "$WORK" "$KEEP" "$BEFORE" "$SHEETS/F2.png" pipeline/look/bench/vince_head_faces "$WORK/pair_a" $([ ${#B[@]} -gt 0 ] && echo "$WORK/pair_b")
