cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
D=${PROOF_DIR:-/tmp/look/mend/b3702/proof}
rm -f $D/proof2.done $D/proof2.txt
git rev-parse HEAD > $D/proof2.tip
s=$(date +%s); npx tsc --noEmit -p . > $D/p2-tsc.log 2>&1; echo "tsc exit $? in $(( $(date +%s) - s )) s" >> $D/proof2.txt
b=$(TZ=America/Boise date '+%-I:%M:%S %p'); s=$(date +%s)
npx vitest run --project unit tests/page.defer-load.test.ts > $D/p2-defer.log 2>&1; e=$?
echo "page.defer-load: vitest exit $e, $b to $(TZ=America/Boise date '+%-I:%M:%S %p MT'), $(( $(date +%s) - s )) s | $(grep -E 'Test Files|Tests  |Duration' $D/p2-defer.log | tr -s ' ' | tr '\n' ';') unhandled: $(grep -c -i 'unhandled' $D/p2-defer.log)" >> $D/proof2.txt
for t in faces.eye-disc-drawn scene.men.heads table.dealjoin shop.economy-stress hands.playthrough; do
  b=$(TZ=America/Boise date '+%-I:%M:%S %p'); s=$(date +%s)
  npx vitest run tests/$t.test.ts > $D/p2-$t.log 2>&1; e=$?
  echo "$t: vitest exit $e, $b to $(TZ=America/Boise date '+%-I:%M:%S %p MT'), $(( $(date +%s) - s )) s | $(grep -E 'Test Files|Tests  |Duration' $D/p2-$t.log | tr -s ' ' | tr '\n' ';') unhandled: $(grep -c -i 'unhandled' $D/p2-$t.log) | free $(df -m /home/user | tail -1 | awk '{print $4}') MiB" >> $D/proof2.txt
done
b=$(TZ=America/Boise date '+%-I:%M:%S %p'); s=$(date +%s)
npx vitest run --project unit tests/livesound.loader.test.ts tests/livesound.radio.test.ts tests/livesound.demand.test.ts tests/livesound.played.test.ts tests/livesound.player.test.ts tests/livesound.gagids.test.ts tests/livesound.ranked.test.ts tests/sound.thirdhold.test.ts > $D/p2-mine.log 2>&1; e=$?
echo "my eight: vitest exit $e, $b to $(TZ=America/Boise date '+%-I:%M:%S %p MT'), $(( $(date +%s) - s )) s | $(grep -E 'Test Files|Tests  |Duration' $D/p2-mine.log | tr -s ' ' | tr '\n' ';') unhandled: $(grep -c -i 'unhandled' $D/p2-mine.log)" >> $D/proof2.txt
node src/sound/testing/played.mjs --check > $D/p2-played.log 2>&1; echo "played.mjs --check exit $?" >> $D/proof2.txt
echo done > $D/proof2.done
