#!/bin/bash
# waits for the last of the 13 red files of (2); stops the run before men.headdrawn (read once, after the bake);
# then the bake of (3) and its first reads.
cd /home/user/workspace/VR-Poker
B=out/work/men/b5951; D=$B/done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
while ! grep -q "tip men.joinread END" $D; do sleep 3; [ -f $B/tip.stopped ] && exit 3; done
pkill -f "$B/run2.sh tip" ; sleep 1; pkill -f "vitest run --project unit tests/men.headdrawn" ; sleep 2
echo "the run of (2) stopped before men.headdrawn by the builder $(t): it is read once, after the bake" >> $D
rm -f out/work/men/b5951/read/men.headdrawn.tip.raw.txt
touch $B/tip.done
$B/bake.sh || exit 1
$B/run2.sh bake men.sipaim men.lipsplace scene.men.holds men.lean men.lookbound men.followhand men.pacestep men.headcost
touch $B/bake.first.done
