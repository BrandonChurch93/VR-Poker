#!/bin/bash
# reads tests/page.opaquesort.test.ts alone, N times, on the tree the worktree stands on
cd /home/user/workspace/wt-e9c
tag=$1; n=$2
for i in $(seq 1 $n); do
  s=$(TZ=America/Boise date '+%-I:%M:%S %p')
  npx vitest run --project browser tests/page.opaquesort.test.ts --reporter=verbose > /dev/shm/b5093/os.$tag.$i.log 2>&1
  rc=$?
  e=$(TZ=America/Boise date '+%-I:%M:%S %p')
  echo "$tag read $i tree $(git rev-parse --short=12 HEAD) exit $rc $s to $e |$(grep -a -E '^ +Tests ' /dev/shm/b5093/os.$tag.$i.log | tr -s ' ') |$(grep -a -E '^ +Duration' /dev/shm/b5093/os.$tag.$i.log | tr -s ' ' | cut -c1-24)" >> /dev/shm/b5093/os.reads.log
done
echo "DONE $tag $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /dev/shm/b5093/os.reads.log
