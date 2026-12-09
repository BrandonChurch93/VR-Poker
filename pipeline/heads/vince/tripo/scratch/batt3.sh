cd /tmp/vh/merge
t0=$(date +%s); npx tsc --noEmit -p . > /tmp/vh/batt_tsc.log 2>&1; echo "tsc lines $(wc -l < /tmp/vh/batt_tsc.log) seconds $(( $(date +%s)-t0 ))"
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts tests/faces.head.vince.test.ts tests/faces.laugh-shapes.test.ts tests/scene.men.heads.test.ts tests/scene.vince.body.test.ts tests/scene.vince.loading.test.ts; do
  t0=$(date +%s); npx vitest run $f > /tmp/vh/batt_$(basename $f).log 2>&1; echo "$f exit $? seconds $(( $(date +%s)-t0 )) | $(grep -E 'Tests |Test Files |Duration' /tmp/vh/batt_$(basename $f).log | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ' | tr '\n' ' ')"
done
