#!/bin/bash
cd /tmp/wp/wt2
echo "tree $(git rev-parse HEAD) changes $(git status --short | wc -l)"
for n in 1 2 3; do
  echo "== run $n $(TZ=America/Boise date +%H:%M:%S) uptime:$(uptime | sed 's/.*load average//')"
  npx vitest run --project unit --project nights tests/hands.stroke-calls.test.ts > /tmp/wp/m63/join_timed_$n.log 2>&1
  sed 's/\x1b\[[0-9;]*m//g' /tmp/wp/m63/join_timed_$n.log | grep -aE "Tests |Duration" | cut -c1-160
  echo "   after:$(uptime | sed 's/.*load average//')"
done
echo TIMEDDONE $(TZ=America/Boise date +%H:%M:%S)
npx tsc --noEmit -p . > /tmp/wp/m63/join_tsc.log 2>&1; echo "tsc $? lines $(wc -l < /tmp/wp/m63/join_tsc.log)"
npx vitest run --project unit --project nights tests/hands. > /tmp/wp/m63/join_group.log 2>&1
sed 's/\x1b\[[0-9;]*m//g' /tmp/wp/m63/join_group.log | grep -aE "Test Files|Tests |Duration" | cut -c1-160
echo GROUPDONE $(TZ=America/Boise date +%H:%M:%S)
