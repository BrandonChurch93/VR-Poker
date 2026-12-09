#!/bin/sh
# B3771 (2) and (6): one heavy run at a time: the tool's print, the three rows, then the two gags through the mixer.
cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
B=/tmp/look/mend/b3771
rm -f $B/row-chain.done $B/heldlines-row2.exit $B/row-green.exit
node pipeline/sound/heldlines.mjs --out $B/heldlines-row2.json > $B/heldlines-row2.txt 2>&1; echo $? > $B/heldlines-row2.exit
npx vitest run --project unit tests/livesound.heldlines.test.ts > $B/row-green.log 2>&1; echo $? > $B/row-green.exit
mkdir -p /dev/shm/held
for g in use.clippers.mullet.donnie use.tonic.grow.donnie; do
  node tools/mix.mjs --take /tmp/look/mend/b3593/takes/$g.whole.take.json --shipped --out /dev/shm/held/mix.$g.wav > $B/mix.$g.txt 2>&1; echo "exit $?" >> $B/mix.$g.txt
done
TZ=America/Boise date '+%-I:%M:%S %p MT' > $B/row-chain.done
