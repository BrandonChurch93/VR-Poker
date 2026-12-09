#!/usr/bin/env bash
# Who draws the lit px of lip_crest_lit's row (lead's B3058 (3)): the line's own points or the points behind them.
# Two paints more of the laugh's still, each tier: one with blue on the points behind the line's own alone, one with blue
# on the line's own points alone (lip_crest_paint.py's third word). line_or_ring.py then splits the row's lit px.
#   bash pipeline/heads/vince/tripo/line_or_ring.sh <scratch worktree of the game> <the mouth's builder's proofb29.mjs> <folder with the pair> <work folder of lip_crest_lit.sh on the same pair> <out json>
# Commit the code first. Two render processes at a time. The stills stay under out/work.
set -uo pipefail
cd "$(dirname "$0")/../../../.."
GAME="${1:?}"; DRAWER="$(readlink -f "${2:?}")"; PAIR="$(readlink -f "${3:?}")"; LIT="$(readlink -f "${4:?}")"; OUT="${5:?}"
export PYTHONDONTWRITEBYTECODE=1
ROOT="$(pwd)"; NOW="$(git rev-parse HEAD)"; CH="$(git status --porcelain | wc -l)"; WORK="${LINE_OR_RING_WORK:-$ROOT/out/work/vince_tripo/${NOW:0:8}/line_or_ring}"; rm -rf "$WORK"; mkdir -p "$WORK"
J=pipeline/heads/vince/tripo/lip_crest_lit.json
q() { python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['still'][sys.argv[2]])" $J "$1"; }
MAN="$(q man)"; LINE="$(q line)"; FACE="$(q face)"; PRESET="$(q preset)"; W="$(q w)"; H="$(q h)"; CAM="$(q cam)"
cp "$DRAWER" "$GAME/pipeline/mouth/proofb29.mjs"; SHA="$(sha256sum "$DRAWER" | cut -d' ' -f1)"; GAMEC="$(git -C "$GAME" rev-parse HEAD)"
for t in film rough; do
  for k in ring line; do
    python3 -B pipeline/heads/vince/tripo/lip_crest_paint.py "$PAIR/vince-head.$t.glb" "$WORK/$t.$k.glb" $k > "$WORK/$t.$k.paint.log" 2>&1 || { echo "the paint $k of $t did not write"; exit 2; }
    (cd "$GAME" && node pipeline/mouth/proofb29.mjs --man "$MAN" --tiers $t --views cam --faces "$FACE" --line "$LINE" --head "$WORK/$t.$k.glb" --preset "$PRESET" --w "$W" --h "$H" --cam "$CAM" --out "$WORK/$k" > "$WORK/$t.$k.log" 2>&1) &
  done
  wait
  rm -f "$WORK/$t.ring.glb" "$WORK/$t.line.glb"
done
python3 -B pipeline/heads/vince/tripo/line_or_ring.py "$WORK" "$LIT" "$OUT" "$NOW" "$CH" "$GAMEC" "$SHA" "$PAIR"
