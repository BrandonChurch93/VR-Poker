#!/bin/bash
# row.sh <tag> <n>, B5252 (3): the opaquesort file's film three-pages row ALONE (vitest -t), n times, on the tree the
# worktree stands on; the memory available written at the start and the end of each read, and sampled every 2 s beside.
cd /home/user/workspace/wt-e9c; export NO_COLOR=1
tag=$1; n=$2; L=/dev/shm/b5093/row.$tag.reads.log
mem(){ awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
now(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
for i in $(seq 1 $n); do
  o=/dev/shm/b5093/row.$tag.$i.log
  ( while :; do echo "$(now) $(mem)"; sleep 2; done ) > /dev/shm/b5093/row.$tag.$i.mem 2>/dev/null & mp=$!
  s=$(now); m0=$(mem)
  npx vitest run --project browser tests/page.opaquesort.test.ts -t "film: three fresh pages with one other drawing beside them" --reporter=verbose > $o 2>&1; rc=$?
  m1=$(mem); e=$(now)
  kill $mp 2>/dev/null; wait $mp 2>/dev/null
  pkill -9 -f ms-playwright/chromium 2>/dev/null
  echo "read $i tree $(git rev-parse --short=12 HEAD) exit $rc $s to $e | memory available $m0 MB at start, $m1 MB at end, lowest $(awk '{print $NF}' /dev/shm/b5093/row.$tag.$i.mem | sort -n | head -1) MB |$(grep -a -E '^ +Tests ' $o | tr -s ' ') |$(grep -a -E '^ +Duration' $o | tr -s ' ' | cut -c1-22)" >> $L
done
echo "DONE $(now)" >> $L
