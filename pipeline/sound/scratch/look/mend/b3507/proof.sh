cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
D=/tmp/look/mend/b3507
rm -f $D/proof.done $D/proof.txt
git rev-parse HEAD > $D/proof.tip
s=$(date +%s); npx tsc --noEmit -p . > $D/tsc.log 2>&1; echo "tsc exit $? in $(( $(date +%s) - s )) s" >> $D/proof.txt
for t in faces.eye-disc-drawn scene.men.heads table.dealjoin shop.economy-stress hands.playthrough; do
  b=$(TZ=America/Boise date '+%-I:%M:%S %p'); s=$(date +%s)
  npx vitest run tests/$t.test.ts > $D/$t.log 2>&1; e=$?
  echo "$t: vitest exit $e, $b to $(TZ=America/Boise date '+%-I:%M:%S %p MT'), $(( $(date +%s) - s )) s | $(grep -E 'Test Files|Tests  |Duration' $D/$t.log | tr -s ' ' | tr '\n' ';') unhandled: $(grep -c -i 'unhandled' $D/$t.log) | free $(df -m /home/user | tail -1 | awk '{print $4}') MiB" >> $D/proof.txt
done
echo done > $D/proof.done
