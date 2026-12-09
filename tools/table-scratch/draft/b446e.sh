cd /tmp/wg
for f in hands.playthrough table.dealjoin shop.economy-stress; do npx vitest run tests/$f.test.ts > /tmp/felt/g/b446e_$f.log 2>&1; done
cp kit/notes/pace-against-drawn.probe.ts tests/zz.pace.test.ts && SEEDS=2,5,9 npx vitest run --project unit tests/zz.pace.test.ts > /tmp/felt/g/p6.log 2>&1; cp kit/notes/pace-against-drawn.json /tmp/draft/pace_join_C.json; rm tests/zz.pace.test.ts; git checkout -q -- kit/notes
touch /tmp/felt/g/b446e.done
