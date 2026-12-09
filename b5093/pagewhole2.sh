#!/bin/bash
# pagewhole2.sh <tag>, B5196: pagewhole.sh's own form (every tests/page.* file, each alone, in its own project) with,
# in scratch only: watch.cjs preloaded (browser events), DEBUG=pw:browser (the browser's stderr and its exit, into the
# file's log) and the memory available sampled every 2 s by file. One line a file in /dev/shm/b5093/<tag>.reads.log.
cd /home/user/workspace/wt-e9c; export NO_COLOR=1
tag=$1; D=/dev/shm/b5093/$tag; L=/dev/shm/b5093/$tag.reads.log; mkdir -p $D; : > $L; : > $D/events.log
now(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
export M2_EVENTS=$D/events.log M2_PW=/home/user/workspace/wt-e9c/node_modules/playwright-core
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--require /dev/shm/b5093/watch.cjs" DEBUG=pw:browser
echo "tree $(git rev-parse --short=12 HEAD) uncommitted $(git status --porcelain | grep -v '^?? dist' | wc -l) start $(now)" >> $L
for f in ${FILES:-tests/page.*test.ts}; do
  if grep -q "\"$f\"" vite.config.ts; then p=browser; else p=unit; fi
  b=$(basename $f); export M2_FILE=$b
  ( while :; do echo "$(now) $(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo)"; sleep 2; done ) > $D/$b.mem 2>/dev/null & mp=$!
  t0=$(now); npx vitest run --project $p $f --reporter=verbose > $D/$b.log 2>&1; e=$?
  kill $mp 2>/dev/null; wait $mp 2>/dev/null
  pkill -9 -f ms-playwright/chromium 2>/dev/null
  echo "$f [$p] exit $e $t0 to $(now) | $(grep -a -E '^\s+Tests ' $D/$b.log | tr -s ' ') | $(grep -a -E '^\s+Duration ' $D/$b.log | tr -s ' ' | cut -c1-22) | lowest memory available $(awk '{print $NF}' $D/$b.mem | sort -n | head -1) MB | browser exits: $(grep -a -c -E 'process did exit' $D/$b.log) seen, $(grep -a -E 'process did exit' $D/$b.log | grep -a -v -c 'exitCode=0, signal=null') not clean" >> $L
done
echo "DONE $(now)" >> $L
