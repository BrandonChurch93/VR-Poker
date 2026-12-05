#!/usr/bin/env bash
# One side of the packer's pair (the lead's ruling B658, Dec 5, 2026): the rough tier from the seat (view room.v1,
# preset hand.before-draw, frame 33) at 1280x720 and the same view drawn at three times the pixels (3840x2160),
# and the joiner's count of draws and triangles. Run from the repository's root:
#   bash pipeline/look/bench/table_pack/draw_pair.sh before     # the tree as it stands
#   bash pipeline/look/bench/table_pack/draw_pair.sh after      # the same, after the packed files are laid over
#                                                               # public/models/table/ in the working tree only
# Writes out/work/table_pack/<side>.seat.png, <side>.3x.png and <side>.drawlines.json (git-ignored).
# Two drawings at a time, never more. Nothing is cut or changed by it.
set -euo pipefail
SIDE="${1:?usage: draw_pair.sh before|after}"
cd "$(git rev-parse --show-toplevel)"
W="out/work/table_pack"
mkdir -p "$W"
draw() { node src/world/bench/still.mjs --view room.v1 --tier rough --format "$1" --preset hand.before-draw --frame 33 --out "$W/$SIDE.$2.png" >"$W/$SIDE.$2.log" 2>&1; }
draw 1280x720 seat & a=$!
draw 3840x2160 3x & b=$!
wait $a; wait $b
set +e
node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset hand.before-draw --frame 33 --top 40 >"$W/$SIDE.drawlines.txt" 2>&1
echo "drawlines exit $?" >>"$W/$SIDE.drawlines.txt"
set -e
cp out/work/whole_game_join1/drawlines_rough*.json "$W/" 2>/dev/null || true
for f in out/work/whole_game_join1/drawlines_rough*; do cp "$f" "$W/$SIDE.$(basename "$f")"; done
sha256sum public/models/table/table.rough.glb public/models/table/table_props.rough.glb >"$W/$SIDE.inputs.sha256"
echo "draw_pair: $SIDE done"
