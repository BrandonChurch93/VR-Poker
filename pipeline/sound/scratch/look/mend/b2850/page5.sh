#!/bin/sh
cd /home/user/workspace/VR-Poker
B=/tmp/look/mend/b2850
for r in C6.09 H2.07 D3.23 D2.r04 H2.05; do
  echo "$r no guard begins $(TZ=America/Boise date '+%-I:%M:%S %p MT')" >> $B/page5.times
  VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 node $B/pagepeak.mjs --take /tmp/look/mend/tt24/keep/$r/take.json --to $B/page.$r --no-guard > $B/page.$r.noguard.out 2>&1; echo "$r no guard exit $?" >> $B/page5.times
  VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 node $B/pagepeak.mjs --take /tmp/look/mend/tt24/keep/$r/take.json --to $B/page.$r > $B/page.$r.guard.out 2>&1; echo "$r guard exit $? $(TZ=America/Boise date '+%-I:%M:%S %p MT')" >> $B/page5.times
done
echo done > $B/page5.exit
