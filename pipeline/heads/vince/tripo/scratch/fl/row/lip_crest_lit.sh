#!/usr/bin/env bash
# The head's skin lit inside the open mouth at the laugh's peak, counted (lead's B2833 (1); lip_crest_lit.json says how).
#   bash pipeline/heads/vince/tripo/lip_crest_lit.sh <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <folder with the pair> <out json> [<crops' folder>]
# The drawer is the mouth's builder's and is not in this tree: it is copied into the scratch worktree's pipeline/mouth and
# its sha256 goes into the record. Commit the code first. Two render processes at a time.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?the scratch worktree}"; DRAWER="$(readlink -f "${2:?the drawer}")"; PAIR="$(readlink -f "${3:?the pair}")"; OUT="${4:?the out json}"; CROPS="${5:-}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="${LIP_CREST_WORK:-$ROOT/out/work/vince_tripo/${NOW:0:8}/lip_crest_lit}"; rm -rf "$WORK"; mkdir -p "$WORK/lit" "$WORK/paint"
J=pipeline/heads/vince/tripo/lip_crest_lit.json
q() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['still'][sys.argv[2]])" $J "$1"; }
MAN="$(q man)"; LINE="$(q line)"; FACE="$(q face)"; PRESET="$(q preset)"; W="$(q w)"; H="$(q h)"; CAM="$(q cam)"
cp "$DRAWER" "$GAME/pipeline/mouth/proofb29.mjs"; SHA="$(sha256sum "$DRAWER" | cut -d' ' -f1)"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
for t in film rough; do
  python3 -B pipeline/heads/vince/tripo/lip_crest_paint.py "$PAIR/vince-head.$t.glb" "$WORK/$t.paint.glb" > "$WORK/$t.paint.log" 2>&1 || { echo "the paint of $t did not write"; exit 2; }
  for k in lit paint; do
    if [ $k = lit ]; then G="$PAIR/vince-head.$t.glb"; else G="$WORK/$t.paint.glb"; fi
    (cd "$GAME" && node pipeline/mouth/proofb29.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head "$G" --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --out "$WORK/$k" > "$WORK/$t.$k.log" 2>&1) &
  done
  wait
done
if [ -n "$CROPS" ]; then python3 -B pipeline/heads/vince/tripo/lip_crest_lit.py "$WORK" "$OUT" "$NOW" "$CH" "$GAMEC" "$SHA" "$CROPS"; else python3 -B pipeline/heads/vince/tripo/lip_crest_lit.py "$WORK" "$OUT" "$NOW" "$CH" "$GAMEC" "$SHA"; fi
