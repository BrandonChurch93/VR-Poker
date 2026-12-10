#!/bin/bash
# out/work/men/salgroup.sh <tag>: tsc, then Sal's scene's group (tests/scene.sal.*, the unit project) on the checkout as it stands.
cd /home/user/workspace/VR-Poker
O=out/work/men/holds/$1.salgroup.raw.txt
{
echo "HEAD $(git rev-parse HEAD)"
echo "TSC START $(TZ=America/Boise date '+%-I:%M:%S %p')"
npx tsc --noEmit 2>&1 | tail -30
echo "TSC EXIT ${PIPESTATUS[0]}"
echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"
NO_COLOR=1 npx vitest run --project unit $(ls tests/scene.sal.*.test.ts) 2>&1
echo "EXIT $?"
echo "END $(TZ=America/Boise date '+%-I:%M:%S %p')"
} > $O 2>&1
