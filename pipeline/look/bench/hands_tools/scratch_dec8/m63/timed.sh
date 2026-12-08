#!/bin/bash
cd /home/user/workspace/VR-Poker
for n in 1 2 3; do
  for f in tests/hands.stroke-calls.test.ts tests/hands.freeplace-calls.test.ts tests/hands.mouse-reach-two.test.ts tests/hands.mouse-reach.test.ts; do
    echo "== run $n $f $(TZ=America/Boise date +%H:%M:%S) uptime:$(uptime | sed 's/.*load average//')"
    npx vitest run --project unit --project nights $f 2>&1 | grep -E "×|Tests |Duration|worst|ms" | cut -c1-330 | head -14
  done
done
echo ALLDONE $(TZ=America/Boise date +%H:%M)
