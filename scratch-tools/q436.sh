#!/bin/bash
# usage: q436.sh <name> <sha>   on the sha, clean, in carryj: tsc, tests/men.outsidesip.test.ts, then the scratch copy with the bar at 0.23 (to see the row red)
N=$1; SHA=$2; L=/tmp/scratch/$N.log; rm -f /tmp/scratch/$N.done
cd /home/user/workspace/carryj || exit 1
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l) free $(fr) MB pid $$" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/$N.done; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD)
git checkout -q --detach $SHA >> $L 2>&1
if [ "$(git rev-parse HEAD)" = "$(git rev-parse $SHA)" ]; then
  t0=$(date +%s); npx tsc --noEmit > /tmp/scratch/$N.tsc.txt 2>&1; TS=$?
  echo "tsc exit $TS | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l)" >> $L
  if [ $TS = 0 ]; then
    t0=$(date +%s); npx vitest run tests/men.outsidesip.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/scratch/$N.row.txt
    echo "men.outsidesip on $(git rev-parse HEAD) | $(grep -E '^ +Tests ' /tmp/scratch/$N.row.txt | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l) | free $(fr) MB" >> $L
    t0=$(date +%s); cp /tmp/scratch/t1/zz.outsidesip23.test.ts tests/zz.outsidesip23.test.ts
    npx vitest run tests/zz.outsidesip23.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/scratch/$N.red.txt
    rm -f tests/zz.outsidesip23.test.ts
    echo "scratch copy, bar 0.23 | $(grep -E '^ +Tests ' /tmp/scratch/$N.red.txt | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l) | free $(fr) MB" >> $L
  fi
else echo "not on $SHA: stop" >> $L; fi
git checkout -q $BR >> $L 2>&1
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/$N.done
