cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
D=/tmp/look/mend/b3507
rm -f $D/proof4.done $D/proof4.txt
git rev-parse HEAD > $D/proof4.tip
s=$(date +%s); npx tsc --noEmit -p . > $D/p4-tsc.log 2>&1; echo "tsc exit $? in $(( $(date +%s) - s )) s" >> $D/proof4.txt
for t in faces.eye-disc-drawn scene.men.heads table.dealjoin shop.economy-stress hands.playthrough; do
  b=$(TZ=America/Boise date '+%-I:%M:%S %p'); s=$(date +%s)
  npx vitest run tests/$t.test.ts > $D/p4-$t.log 2>&1; e=$?
  echo "$t: vitest exit $e, $b to $(TZ=America/Boise date '+%-I:%M:%S %p MT'), $(( $(date +%s) - s )) s | $(grep -E 'Test Files|Tests  |Duration' $D/p4-$t.log | tr -s ' ' | tr '\n' ';') unhandled: $(grep -c -i 'unhandled' $D/p4-$t.log) | free $(df -m /home/user | tail -1 | awk '{print $4}') MiB" >> $D/proof4.txt
done
b=$(TZ=America/Boise date '+%-I:%M:%S %p'); s=$(date +%s)
npx vitest run --project unit tests/livesound.loader.test.ts tests/livesound.radio.test.ts tests/livesound.demand.test.ts tests/livesound.played.test.ts tests/livesound.player.test.ts tests/livesound.looprows.test.ts > $D/p4-mine.log 2>&1; e=$?
echo "my five: vitest exit $e, $b to $(TZ=America/Boise date '+%-I:%M:%S %p MT'), $(( $(date +%s) - s )) s | $(grep -E 'Test Files|Tests  |Duration' $D/p4-mine.log | tr -s ' ' | tr '\n' ';') unhandled: $(grep -c -i 'unhandled' $D/p4-mine.log)" >> $D/proof4.txt
echo done > $D/proof4.done
