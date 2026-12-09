#!/bin/sh
cd /home/user/workspace/VR-Poker
B=/tmp/look/mend/b2919
TZ=America/Boise date '+%-I:%M:%S %p MT' > $B/count3.again
for k in 0 1 2; do
  VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 node pipeline/sound/reports/levels/pagecount.mjs $B/p$k.jsonl --part $k/3 > $B/p$k.log 2>&1; echo $? > $B/p$k.exit
done
TZ=America/Boise date '+%-I:%M:%S %p MT' > $B/count3.ended
