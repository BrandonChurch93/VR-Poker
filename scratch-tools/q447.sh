#!/bin/bash
# usage: q447.sh <name> <sha> <label>   the trial of line 417 (scratch copies) on the sha, clean, in carryj
N=$1; SHA=$2; LB=$3; L=/tmp/scratch/$N.log; rm -f /tmp/scratch/$N.done
cd /home/user/workspace/carryj || exit 1
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l) free $(fr) MB pid $$" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/$N.done; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD); t0=$(date +%s)
git checkout -q --detach $SHA >> $L 2>&1
if [ "$(git rev-parse HEAD)" = "$(git rev-parse $SHA)" ]; then
  cp /tmp/scratch/p8/zz.donniemanP.ts /tmp/scratch/p10/zz.donnieman417.ts /tmp/scratch/p10/zz.trial417.test.ts tests/
  npx tsc --noEmit > /tmp/scratch/$N.tsc.txt 2>&1; TS=$?
  [ $TS = 0 ] && TRACE=$LB npx vitest run tests/zz.trial417.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/scratch/$N.txt
  rm -f tests/zz.trial417.test.ts tests/zz.donniemanP.ts tests/zz.donnieman417.ts
  echo "$LB on $(git rev-parse HEAD) | tsc exit $TS | $(grep -E '^ +Tests ' /tmp/scratch/$N.txt 2>/dev/null | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l) | free $(fr) MB" >> $L
else echo "not on $SHA: stop" >> $L; fi
git checkout -q $BR >> $L 2>&1
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/$N.done
