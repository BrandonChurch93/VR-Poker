#!/bin/bash
# pagewhole.sh <tag>: every tests/page.* file, each alone, in its own project; one line a file in /dev/shm/b5093/<tag>.reads.log
cd /home/user/workspace/wt-e9c; export NO_COLOR=1
tag=$1; L=/dev/shm/b5093/$tag.reads.log; mkdir -p /dev/shm/b5093/$tag; : > $L
now(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "tree $(git rev-parse --short=12 HEAD) uncommitted $(git status --porcelain | grep -v '^?? dist' | wc -l) start $(now)" >> $L
for f in tests/page.*test.ts; do
  if grep -q "\"$f\"" vite.config.ts; then p=browser; else p=unit; fi
  t0=$(now); npx vitest run --project $p $f --reporter=verbose > /dev/shm/b5093/$tag/$(basename $f).log 2>&1; e=$?
  pkill -9 -f ms-playwright/chromium 2>/dev/null
  echo "$f [$p] exit $e $t0 to $(now) | $(grep -a -E '^\s+Tests ' /dev/shm/b5093/$tag/$(basename $f).log | tr -s ' ') | $(grep -a -E '^\s+Duration ' /dev/shm/b5093/$tag/$(basename $f).log | tr -s ' ' | cut -d'(' -f1)" >> $L
done
echo "DONE $(now)" >> $L
