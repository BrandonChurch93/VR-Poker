#!/bin/bash
D=out/work/men/b6036/b6248
for n in men.pacestep men.pacebefore men.pacejoin men.secondturn men.sipcuts men.joinread men.wrists60 men.facereads scene.men.heads men.walk men.startcost; do
  [ -f $D/stop ] && break
  bash $D/run.sh scratch/men_builder-b6235-road road tests/$n.test.ts
  [ -f $D/stop ] && break
  bash $D/run.sh scratch/men_builder-b5978-rows base tests/$n.test.ts
done
git switch -q scratch/men_builder-b6235-road
touch $D/loop.done
