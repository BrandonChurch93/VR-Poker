#!/bin/bash
cd /tmp/vh/join; W=/tmp/vh/plain/work
SHOT="--px 1920 --place 0,1.32,0.9 --aimhead 0,-0.002,0.03 --fov 13.3"
for t in "$@"; do
( node src/world/bench/cards_cells.mjs --tier $t --out $W/nolook --name player --tick 4868 $SHOT --nolook 1 --plain 1 --keepreads > $W/$t.player.log 2>&1 ) &
( node src/world/bench/cards_cells.mjs --tier $t --out $W/nolook --name cards --tick 4980 $SHOT --nolook 1 --plain 1 --keepreads > $W/$t.cards.log 2>&1 ) &
wait
done
git -C /tmp/vh/join checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
