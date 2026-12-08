#!/bin/bash
# SCRATCH try2.sh <name> <tier>: the band's rows (working-tree file), the height rows and the inside rows on b6af90cf5 with /tmp/hd/<name>.<tier>.glb laid in as Donnie's head
N=$1; T=$2; rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men /tmp/lay/tests; cp /tmp/hd/$N.$T.glb /tmp/lay/public/assets/men/donnie-head.$T.glb; cp /tmp/keep/tests/scene.donnie.mouth-rim.test.ts /tmp/lay/tests/
/tmp/don/one.sh b6af90cf5 /tmp/don/try2_$N.$T.log tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-reach.test.ts -t "$T"
rm -rf /tmp/lay
grep -aE "the band over|the share 0|Tests |^ +[×✓] |^ [×✓]" /tmp/don/try2_$N.$T.log | sed -E "s/Donnie $T, //; s/\(1600 x 900 at ([0-9.]+) degrees[^)]*\)/\1/; s/laugh.s peak: //; s/the band over his upper teeth //; s/\(median of ([0-9]+) columns of the row.s middle third; bar 0\); by parts, each a median of its own: /| /; s/; beside it.*//; s/upper row x [0-9]+ to [0-9]+, //" | cut -c1-${CUT:-300}
