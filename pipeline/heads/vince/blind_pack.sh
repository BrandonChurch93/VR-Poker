#!/usr/bin/env bash
# Vince's head: the pack for a blind review (see blind_pack.py).
#   bash pipeline/heads/vince/blind_pack.sh [samples]
# Commit the code first; key.json names that commit. Two render processes, no more.
# The sheets are copied to /tmp first; nothing reads references/approved after that but the MANIFEST.
set -euo pipefail
cd "$(dirname "$0")/../../.."
SAMPLES="${1:-48}"
WORK=out/work/vince_head; SHEETS=/tmp/vince_head_sheets; BL=.tools/blender/blender
NOW="$(git rev-parse HEAD)"; OUT="pipeline/look/bench/vince_head_blind/$(date -u +%H%Mutc)_${NOW:0:8}"
mkdir -p "$WORK" "$SHEETS"
cp "references/approved/VR Poker - R4 F2 - 2400x1792.png" "$SHEETS/F2.png"
cp "references/approved/VR Poker - R4 P2 - 2400x1792.png" "$SHEETS/P2.png"
[ -f "$WORK/warped.npz" ] || python3 pipeline/heads/vince/build_geometry.py "$WORK" > "$WORK/build.log"
python3 pipeline/heads/vince/finish_head.py "$WORK" > "$WORK/finish.log"
mapfile -t FR < <(python3 pipeline/heads/vince/blind_pack.py frames "$WORK")
A=(); B=(); i=0
for f in "${FR[@]}"; do if [ $((i % 2)) -eq 0 ]; then A+=("$f"); else B+=("$f"); fi; i=$((i + 1)); done
rm -rf "$WORK/blind_a" "$WORK/blind_b"
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/blind_a" out/work/vince/vince-body.film.glb "$SAMPLES" "${A[@]}" > "$WORK/blind_a.log" 2>&1 &
$BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- "$WORK" render "$WORK/blind_b" out/work/vince/vince-body.film.glb "$SAMPLES" "${B[@]}" > "$WORK/blind_b.log" 2>&1 &
wait
python3 pipeline/heads/vince/blind_pack.py pack "$WORK" "$SHEETS/F2.png" "$SHEETS/P2.png" "$OUT" "$WORK/blind_a" "$WORK/blind_b"
