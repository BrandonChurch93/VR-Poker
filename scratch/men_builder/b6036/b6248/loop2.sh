#!/bin/bash
# B6248: the nine files left, on the build first (the lead's order), then the same nine on f0ce806f. One process at a time.
D=out/work/men/b6036/b6248
L="men.pacejoin men.secondturn men.sipcuts men.joinread men.wrists60 men.facereads scene.men.heads men.walk men.startcost"
for n in $L; do [ -f $D/stop2 ] && break; bash $D/run.sh scratch/men_builder-b6235-road road tests/$n.test.ts; done
touch $D/loop2.road.done
for n in $L; do [ -f $D/stop2 ] && break; bash $D/run.sh scratch/men_builder-b5978-rows base tests/$n.test.ts; done
git switch -q scratch/men_builder-b6235-road
touch $D/loop2.done
