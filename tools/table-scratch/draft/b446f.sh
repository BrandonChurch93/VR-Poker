cd /tmp/wg
for f in hands.playthrough table.dealjoin shop.economy-stress; do npx vitest run tests/$f.test.ts > /tmp/felt/g/b446f_$f.log 2>&1; done
touch /tmp/felt/g/b446f.done
