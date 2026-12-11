#!/bin/bash
# B6295 (6): the same twelve files on the trial (scratch/men_builder-b6295-yield), one process at a time; the two money-far rows first, the long files last.
D=out/work/men/b6036/b6248; Y=out/work/men/b6036/b6295; BR=scratch/men_builder-b6295-yield
bash $D/run.sh $BR yield tests/men.moneyfar.test.ts -t 'NOT MET \(B3155 \(3\)\): Vince'
for n in men.pacestep men.facereads scene.men.heads men.walk men.startcost men.pacejoin men.secondturn men.sipcuts men.wrists60 men.pacebefore men.joinread; do [ -f $Y/stop3 ] && break; bash $D/run.sh $BR yield tests/$n.test.ts; done
touch $Y/loop3.done
