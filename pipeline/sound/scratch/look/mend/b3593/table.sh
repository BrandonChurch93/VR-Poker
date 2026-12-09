#!/bin/sh
# B3593 (3), B3601 (3): the shop's loops through the player's chain, on the checked-out tree. No call.
cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
B=/tmp/look/mend/b3593
rm -f $B/table.done
git rev-parse HEAD > $B/table.tip
: > $B/table-print.txt
while read gag loops; do
  node tools/take.mjs --preset gag.$gag --out $B/takes/$gag.whole.take.json >> $B/table-print.txt 2>&1
  node $B/variants.mjs $B/takes/$gag.whole.take.json $gag $loops >> $B/table-print.txt 2>&1
  for v in loops loops+beds whole; do
    echo "=== $gag.$v page-guard" >> $B/table-print.txt
    node src/sound/testing/takepeak.mjs --take $B/takes/$gag.$v.take.json 2>&1 | cut -c1-420 >> $B/table-print.txt
    echo "exit $?" >> $B/table-print.txt
  done
  echo "=== $gag.whole --no-guard" >> $B/table-print.txt
  node src/sound/testing/takepeak.mjs --take $B/takes/$gag.whole.take.json --no-guard 2>&1 | cut -c1-420 >> $B/table-print.txt
  echo "exit $?" >> $B/table-print.txt
done <<LIST
use.boombox.play tape.hiss
use.flare.strike flare.burn
use.extinguisher.blast.sal ext.blast
use.clippers.mullet.donnie clip.buzz,clip.cut
use.tonic.grow.donnie clip.buzz,clip.cut
LIST
date > $B/table.done
