#!/bin/bash
# B5279 (4d): the next dry-run page folder, from the line's tip (4e2fcf66), made by the tree's own build into /dev/shm,
# and read by the rows that read dist. Nothing is published by it. One row at a time; each line carries its clock.
cd /home/user/workspace/wt-e9c; export NO_COLOR=1
L=/dev/shm/dry16.log; : > $L
now(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
D=/dev/shm/dry-z100
echo "tree $(git rev-parse HEAD) status $(git status --porcelain | wc -l) start $(now) memAvailMB $(free -m | awk '/Mem:/{print $7}') rootMB $(df -BM --output=avail / | tail -1 | tr -d ' M') shmMB $(df -BM --output=avail /dev/shm | tail -1 | tr -d ' M')" >> $L
rm -rf $D; mkdir -p $D; rm -f dist; ln -s $D dist
t0=$(date +%s); node tools/build.mjs > /dev/shm/dry16.build.log 2>&1; e=$?
echo "BUILD exit $e $(( $(date +%s)-t0 )) s ended $(now) | files $(find $D -type f | wc -l) bytes $(find $D -type f -printf '%s\n' | awk '{s+=$1} END{print s}') | largest $(find $D -type f -printf '%s %P\n' | sort -rn | head -1) | paths with references/approved $(find $D | grep -c 'references/approved') | stamp $(tr -d '\n ' < dist.stamp.json | cut -c1-260)" >> $L
echo "PART1" >> $L
pkill -f ms-playwright/chromium 2>/dev/null
run(){ # project file
  local t0=$(now) s0=$(date +%s) n=$(basename $2 .test.ts); npx vitest run --project $1 $2 > /dev/shm/dry16.r.$n.log 2>&1; local e=$?
  pkill -f ms-playwright/chromium 2>/dev/null
  echo "$2 [$1] exit $e $t0 to $(now) $(( $(date +%s)-s0 )) s | $(rg '^\s+Tests ' /dev/shm/dry16.r.$n.log | tr -s ' ') | built anew: $(rg -c 'Build done' /dev/shm/dry16.r.$n.log) | memAvailMB $(free -m | awk '/Mem:/{print $7}')" >> $L
}
run unit tests/page.b4837-diststamp.test.ts
run unit tests/page.b3153-facespack.test.ts
run unit tests/sound.headtrim.test.ts
run browser tests/page.b2821.test.ts
run browser tests/page.b3131-idlewire.test.ts
run browser tests/page.b3198-portraits.test.ts
run browser tests/page.b3531-worker.test.ts
echo "PART2" >> $L
run browser tests/page.b4797-uploads.test.ts
run browser tests/page.b5071-heldframe.test.ts
echo "PART3" >> $L
run browser tests/page.b3635-reload.test.ts
run browser tests/page.b4045-reloadparts.test.ts
echo "PART4 stamp at end $(tr -d '\n ' < dist.stamp.json | cut -c1-120) | index $(sha256sum $D/index.html | cut -c1-12) | files $(find $D -type f | wc -l) | root $(df -BM --output=avail / | tail -1 | tr -d ' ') shm $(df -BM --output=avail /dev/shm | tail -1 | tr -d ' ')" >> $L
echo DONE >> $L
