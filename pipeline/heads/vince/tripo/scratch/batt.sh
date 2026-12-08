cd /tmp/vh/merge
t0=$(date +%s); npx tsc --noEmit -p . > /tmp/vh/batt_tsc.log 2>&1; echo "tsc exit $? lines $(wc -l < /tmp/vh/batt_tsc.log) seconds $(( $(date +%s)-t0 ))"
for f in tests/engine.keysnight.test.ts tests/faces.look.night.test.ts tests/game.night.test.ts; do
  t0=$(date +%s); npx vitest run $f > /tmp/vh/batt_$(basename $f).log 2>&1; echo "$f exit $? seconds $(( $(date +%s)-t0 )) | $(grep -E 'Tests |Test Files ' /tmp/vh/batt_$(basename $f).log | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ' | tr '\n' ' ')"
done
