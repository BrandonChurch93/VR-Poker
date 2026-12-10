#!/bin/bash
# B5951 (3), after the bake: headdrawn (running), the cuts' made file, the other 10 red files, the rest of the 76.
cd /home/user/workspace/VR-Poker
B=out/work/men/b5951; D=$B/done.txt
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
while ! test -f $B/bake2.done; do sleep 3; test -f $B/bake2.stopped && exit 3; done
cp $B/read/men.headdrawn.bake2.raw.txt $B/read/men.headdrawn.bake.raw.txt
echo "DISK before the cuts' tool: $(free) MB $(t)" >> $D
[ "$(free)" -lt 1800 ] && { echo "STOP under the floor before the cuts' tool $(t)" >> $D; touch $B/rest.stopped; exit 3; }
cp src/scenes/men/sipcuts.rows.json $B/before/sipcuts.rows.json
npx tsx src/scenes/men/sipyaw.tool.ts --cuts --write > $B/remake/sipcuts.log 2>&1; echo "bake: the cuts' tool EXIT $? $(t)" >> $D
cp src/scenes/men/sipcuts.rows.json $B/after/sipcuts.rows.json
python3 $B/leaves.py sipcuts.rows.json $B/before/sipcuts.rows.json $B/after/sipcuts.rows.json > $B/made.cuts.txt 2>&1
touch $B/cuts.done
$B/run2.sh bake men.facereads men.moneyfar men.cutclock men.siprelease men.sip men.emptyhold men.headturn men.sipcuts men.pacebefore men.joinread || exit 3
touch $B/red.done
$B/run2.sh bake $(cat $B/order.rest.txt) || exit 3
touch $B/rest.done
