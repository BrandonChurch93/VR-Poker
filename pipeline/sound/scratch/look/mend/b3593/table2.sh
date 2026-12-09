#!/bin/sh
cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
B=/tmp/look/mend/b3593
rm -f $B/table2.done
git rev-parse HEAD > $B/table2.tip
: > $B/table2-print.txt
while read gag loops tick who; do
  node $B/variants2.mjs $B/takes/$gag.whole.take.json $gag $loops $tick $who >> $B/table2-print.txt 2>&1
  for v in loops+beds loops+beds+line loops+beds+line+deal4+tap2; do
    for g in page-guard --no-guard; do
      echo "=== $gag.$v $g" >> $B/table2-print.txt
      if [ $g = page-guard ]; then node src/sound/testing/takepeak.mjs --take $B/takes/$gag.$v.take.json 2>&1 | cut -c1-420 >> $B/table2-print.txt; else node src/sound/testing/takepeak.mjs --take $B/takes/$gag.$v.take.json --no-guard 2>&1 | cut -c1-420 >> $B/table2-print.txt; fi
      echo "exit $?" >> $B/table2-print.txt
    done
  done
done <<LIST
use.boombox.play tape.hiss 628 Donnie
use.flare.strike flare.burn 1124 Donnie
use.extinguisher.blast.sal ext.blast 474 Donnie
use.clippers.mullet.donnie clip.buzz,clip.cut 458 Donnie
LIST
for g in page-guard --no-guard; do
  echo "=== beds+deal4+tap2 $g" >> $B/table2-print.txt
  if [ $g = page-guard ]; then node src/sound/testing/takepeak.mjs --take $B/takes/use.boombox.play.beds+deal4+tap2.take.json 2>&1 | cut -c1-420 >> $B/table2-print.txt; else node src/sound/testing/takepeak.mjs --take $B/takes/use.boombox.play.beds+deal4+tap2.take.json --no-guard 2>&1 | cut -c1-420 >> $B/table2-print.txt; fi
  echo "exit $?" >> $B/table2-print.txt
done
date > $B/table2.done
