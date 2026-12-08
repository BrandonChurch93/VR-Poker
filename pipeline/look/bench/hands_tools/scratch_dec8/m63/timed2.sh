#!/bin/bash
cd /home/user/workspace/VR-Poker
for n in 2 3; do
  f=tests/hands.stroke-calls.test.ts
  echo "== run $n $f $(TZ=America/Boise date +%H:%M:%S) uptime:$(uptime | sed 's/.*load average//')"
  npx vitest run --project unit --project nights $f 2>&1 > /tmp/wp/m63/timed_full_$n.log; grep -aE "×|Tests |Duration" /tmp/wp/m63/timed_full_$n.log | cut -c1-200 | head -8
done
echo ALLDONE $(TZ=America/Boise date +%H:%M)
