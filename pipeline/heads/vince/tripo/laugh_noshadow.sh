#!/usr/bin/env bash
# The laugh's still with the lamps' shadows off (lead's B3447 (4) d: the print with the shadows off, for the flat patches).
#   bash pipeline/heads/vince/tripo/laugh_noshadow.sh <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <folder with the pair> <out folder> <out json>
# The drawer is the mouth's builder's and is not edited: a copy of it is written into the scratch worktree's
# pipeline/mouth as proofb29.noshadow.mjs with three lines put in (laugh_noshadow.py writes it and says which), so
# that the page's own drawer is taken as the page makes it (by the hook three.js gives its tools) and its shadow pass
# is turned off before the still; no light moves and no file of the tree is touched. The run stops if no drawer was
# turned or if a shadow pass stands on after the still. Draws lip_crest_lit.json's still of each tier into
# <out folder>/lit (two render processes at a time) and writes the record; <out folder>/lit/noshadow.json says what
# was done, so a row read on these stills can say so. A print beside the still with the shadows on: it names no pair.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; DRAWER="$(readlink -f "${2:?the drawer}")"; PAIR="$(readlink -f "${3:?the pair}")"; WORK="${4:?the out folder}"; OUT="${5:?the out json}"
export PYTHONDONTWRITEBYTECODE=1
NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; rm -rf "$WORK/lit"; mkdir -p "$WORK/lit"
J=pipeline/heads/vince/tripo/lip_crest_lit.json
q() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['still'][sys.argv[2]])" $J "$1"; }
MAN="$(q man)"; LINE="$(q line)"; FACE="$(q face)"; PRESET="$(q preset)"; W="$(q w)"; H="$(q h)"; CAM="$(q cam)"
python3 -B pipeline/heads/vince/tripo/laugh_noshadow.py copy "$DRAWER" "$GAME/pipeline/mouth/proofb29.noshadow.mjs" || exit 2
for t in film rough; do
  (cd "$GAME" && node pipeline/mouth/proofb29.noshadow.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head "$PAIR/vince-head.$t.glb" --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --out "$WORK/lit" > "$WORK/$t.noshadow.log" 2>&1) &
done
wait
python3 -B pipeline/heads/vince/tripo/laugh_noshadow.py record "$DRAWER" "$GAME/pipeline/mouth/proofb29.noshadow.mjs" "$WORK" "$PAIR" "$OUT" "$NOW" "$CH" "$(git -C "$GAME" rev-parse HEAD)"
