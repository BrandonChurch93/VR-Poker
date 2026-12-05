#!/usr/bin/env bash
# One packed pair of files drawn by the page as it stands (the lead's rulings B658 and B681, Dec 5, 2026):
#   bash pipeline/look/bench/table_pack/draw_variant.sh <label> <packed table.glb> <packed props.glb> [--count] [--order]
# Lays the two files over public/models/table/table.rough.glb and table_props.rough.glb IN THE WORKING TREE ONLY,
# draws the rough tier from the seat (view room.v1, preset hand.before-draw, frame 33) at 1280x720 and at 3840x2160
# into out/work/table_pack/<label>.seat.png and <label>.3x.png, with --count also runs the joiner's drawlines.mjs, with --order also order.mjs,
# and then puts the two committed files back (also when it is stopped), and says their sha256.
# The inputs must not be the public files themselves. Two drawings at a time, never more.
set -euo pipefail
LABEL="${1:?usage: draw_variant.sh <label> <table.glb> <props.glb> [--count]}"; TABLE="$(realpath "$2")"; PROPS="$(realpath "$3")"; COUNT="${4:-}"
cd "$(git rev-parse --show-toplevel)"
W="out/work/table_pack"; PT="public/models/table/table.rough.glb"; PP="public/models/table/table_props.rough.glb"
mkdir -p "$W"
if [ -n "$(git status --porcelain -- public/models/table)" ]; then echo "draw_variant: public/models/table is not as committed; restore it first." >&2; exit 1; fi
case "$TABLE$PROPS" in *public/models/table*) echo "draw_variant: give packed files outside public/models/table" >&2; exit 1;; esac
back() { git checkout -- public/models/table/; sha256sum "$PT" "$PP" >"$W/$LABEL.restored.sha256"; }
trap back EXIT
cp "$TABLE" "$PT"; cp "$PROPS" "$PP"
sha256sum "$PT" "$PP" >"$W/$LABEL.inputs.sha256"
draw() { node src/world/bench/still.mjs --view room.v1 --tier rough --format "$1" --preset hand.before-draw --frame 33 --out "$W/$LABEL.$2.png" >"$W/$LABEL.$2.log" 2>&1; }
draw 1280x720 seat & a=$!
draw 3840x2160 3x & b=$!
wait $a; wait $b
if [ "$COUNT" = "--order" ] || [ "${5:-}" = "--order" ]; then
  node pipeline/look/bench/table_pack/order.mjs --out "$W/$LABEL.order.json" >"$W/$LABEL.order.txt" 2>&1 || echo "order.mjs failed" >>"$W/$LABEL.order.txt"
fi
if [ "$COUNT" = "--count" ]; then
  set +e
  node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset hand.before-draw --frame 33 --top 40 >"$W/$LABEL.drawlines.txt" 2>&1
  echo "drawlines exit $?" >>"$W/$LABEL.drawlines.txt"
  set -e
  for f in out/work/whole_game_join1/drawlines_rough*; do cp "$f" "$W/$LABEL.$(basename "$f")"; done
fi
sha256sum "$PT" "$PP" >"$W/$LABEL.inputs.end.sha256"
cmp -s "$W/$LABEL.inputs.sha256" "$W/$LABEL.inputs.end.sha256" || { echo "draw_variant: the laid files changed while drawing" >&2; exit 1; }
echo "draw_variant: $LABEL done"
