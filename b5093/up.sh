#!/bin/bash
# up.sh <tag> <n>: tests/page.b4797-uploads.test.ts whole, alone, n times, on the tree the worktree stands on
cd /home/user/workspace/wt-e9c; export NO_COLOR=1
tag=$1; n=$2; L=/dev/shm/b5093/up.$tag.reads.log
for i in $(seq 1 $n); do
  s=$(TZ=America/Boise date '+%-I:%M:%S %p')
  npx vitest run --project browser tests/page.b4797-uploads.test.ts --reporter=verbose > /dev/shm/b5093/up.$tag.$i.log 2>&1; rc=$?
  pkill -9 -f ms-playwright/chromium 2>/dev/null
  echo "read $i tree $(git rev-parse --short=12 HEAD) exit $rc $s to $(TZ=America/Boise date '+%-I:%M:%S %p') |$(grep -a -E '^ +Tests ' /dev/shm/b5093/up.$tag.$i.log | tr -s ' ') |$(grep -a -E '^ +Duration' /dev/shm/b5093/up.$tag.$i.log | tr -s ' ' | cut -c1-22)" >> $L
done
echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
