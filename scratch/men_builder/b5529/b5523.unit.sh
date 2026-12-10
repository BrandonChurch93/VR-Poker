#!/bin/bash
cd /home/user/workspace/VR-Poker
O=out/work/men/holds/b5523.merge.unit.raw.txt
{
echo "HEAD $(git rev-parse HEAD)"
echo "TSC START $(TZ=America/Boise date '+%-I:%M:%S %p')"
npx tsc --noEmit 2>&1 | tail -30
echo "TSC EXIT ${PIPESTATUS[0]}"
echo "TSC END $(TZ=America/Boise date '+%-I:%M:%S %p')"
echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"
NO_COLOR=1 npx vitest run --project unit 2>&1
echo "EXIT $?"
echo "END $(TZ=America/Boise date '+%-I:%M:%S %p')"
} > $O 2>&1
