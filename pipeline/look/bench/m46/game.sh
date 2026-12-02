#!/bin/bash
# The game's own seat stills V1 to V3 (film, 2720x1530) with their patches against the copies of the approved
# pictures, then the frame's cost. One name a run: bash pipeline/look/bench/m46/game.sh before|after (about 2 min 40 s, alone)
set -e
N=$1; D=out/work/world/m46/game; mkdir -p $D
for v in 1 2 3; do
  node tools/still.mjs --view room.v$v --preset hand.before-draw --format 2720x1530 --tier film --out $D/$N.v$v.png > $D/$N.v$v.log 2>&1
  node tools/measure.mjs patches --frame $D/$N.v$v.png --picture out/work/world/refs/V$v.png --view room.v$v | head -1
  cp out/work/measure/patches.room.v$v.V$v.json $D/$N.patches.v$v.json
done
node src/world/bench/cost.mjs | tee $D/$N.cost.txt
