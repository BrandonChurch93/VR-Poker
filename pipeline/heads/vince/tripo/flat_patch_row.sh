#!/usr/bin/env bash
# Flat patches on the upper lip at the laugh's still (lead's B3298 (3); flat_patch_row.py says how).
#   bash pipeline/heads/vince/tripo/flat_patch_row.sh <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <folder with the pair> <work of lip_crest_lit.sh on that pair> <the copy, png> <out json> [<folder with the lit stills to read, where not the work's own>]
# Draws tri_paint.py's paint of each tier with lip_crest_lit.json's still (two render processes at a time) and counts.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; DRAWER="$(readlink -f "${2:?the drawer}")"; PAIR="$(readlink -f "${3:?the pair}")"; WORK="$(readlink -f "${4:?the work}")"; COPY="${5:?the copy}"; OUT="${6:?the out json}"; LIT="${7:-$WORK/lit}"
export PYTHONDONTWRITEBYTECODE=1
J=pipeline/heads/vince/tripo/lip_crest_lit.json
q() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['still'][sys.argv[2]])" $J "$1"; }
MAN="$(q man)"; LINE="$(q line)"; FACE="$(q face)"; PRESET="$(q preset)"; W="$(q w)"; H="$(q h)"; CAM="$(q cam)"
cp "$DRAWER" "$GAME/pipeline/mouth/proofb29.mjs"; rm -rf "$WORK/tri"; mkdir -p "$WORK/tri"
for t in film rough; do
  python3 -B pipeline/heads/vince/tripo/tri_paint.py "$PAIR/vince-head.$t.glb" "$WORK/$t.tri.glb" > "$WORK/$t.tri.paint.log" 2>&1 || { echo "the triangles' paint of $t did not write"; exit 2; }
  (cd "$GAME" && node pipeline/mouth/proofb29.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head "$WORK/$t.tri.glb" --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --out "$WORK/tri" > "$WORK/$t.tri.log" 2>&1) &
done
wait
rm -f "$WORK"/*.tri.glb
python3 -B pipeline/heads/vince/tripo/flat_patch_row.py "$WORK" "$LIT" "$WORK/tri" "$COPY" "$OUT"
