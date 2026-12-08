#!/usr/bin/env bash
# The row of lip_shade.py (lead's B3009 (1)): on the laugh's still the shade changes 0 px outside the boxes, and 0 of the
# line's own points change their colour, both tiers. Red when either is over 0.
#   bash pipeline/heads/vince/tripo/lip_shade_row.sh <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <pair before the shade> <pair after it> <out record json> [<out jpg>]
# Commit the code first. Two render processes at a time. The stills stay under out/work.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?}"; DRAWER="$(readlink -f "${2:?}")"; A="$(readlink -f "${3:?}")"; B="$(readlink -f "${4:?}")"; REC="${5:?}"; OUT="${6:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="${LIP_SHADE_ROW_WORK:-$ROOT/out/work/vince_tripo/${NOW:0:8}/lip_shade_row}"; rm -rf "$WORK"; mkdir -p "$WORK/a" "$WORK/b"
J=pipeline/heads/vince/tripo/lip_crest_lit.json
q() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['still'][sys.argv[2]])" $J "$1"; }
MAN="$(q man)"; LINE="$(q line)"; FACE="$(q face)"; PRESET="$(q preset)"; W="$(q w)"; H="$(q h)"; CAM="$(q cam)"
cp "$DRAWER" "$GAME/pipeline/mouth/proofb29.mjs"; SHA="$(sha256sum "$DRAWER" | cut -d' ' -f1)"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
for t in film rough; do
  for k in a b; do
    if [ $k = a ]; then G="$A/vince-head.$t.glb"; else G="$B/vince-head.$t.glb"; fi
    (cd "$GAME" && node pipeline/mouth/proofb29.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head "$G" --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --out "$WORK/$k" > "$WORK/$t.$k.log" 2>&1) &
  done
  wait
done
python3 -B pipeline/heads/vince/tripo/lip_shade_row.py "$WORK" "$REC" "$NOW" "$CH" "$GAMEC" "$SHA" "$A" "$B" "$OUT"
