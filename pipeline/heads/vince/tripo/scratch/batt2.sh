cd /tmp/vh/merge
for f in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts; do
  t0=$(date +%s); npx vitest run $f > /tmp/vh/batt_$(basename $f).log 2>&1; echo "$f exit $? seconds $(( $(date +%s)-t0 )) | $(grep -E 'Tests |Test Files |Duration' /tmp/vh/batt_$(basename $f).log | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ' | tr '\n' ' ')"
done
