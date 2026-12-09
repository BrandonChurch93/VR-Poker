#!/bin/bash
# usage: q471.sh <sha>   B5439 (4): the two walk-known probes (Donnie, then Vince) on the sha, clean, in carryj; one run at a time
SHA=$1; L=/tmp/scratch/q471.log; rm -f /tmp/scratch/q471.done; mkdir -p /tmp/scratch/q471
cd /home/user/workspace/carryj || exit 1
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB pid $$" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/q471.done; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD)
git checkout -q --detach $SHA >> $L 2>&1
if [ "$(git rev-parse HEAD)" = "$(git rev-parse $SHA)" ]; then
  echo "now HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
  for W in D V; do
    [ $W = D ] && C=zz.donniemanP.ts || C=zz.vincemanP.ts; PR=zz.wk$W.test.ts; t0=$(date +%s)
    cp /tmp/scratch/p15/$C /tmp/scratch/p15/$PR tests/
    npx tsc --noEmit > /tmp/scratch/q471/tsc.$W.txt 2>&1; TS=$?
    [ $TS = 0 ] && npx vitest run tests/$PR 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/scratch/q471/$W.txt
    rm -f tests/$PR tests/$C
    echo "$PR on $(git rev-parse HEAD) | tsc exit $TS | $(grep -E '^ +Tests ' /tmp/scratch/q471/$W.txt 2>/dev/null | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | ended $(TZ=America/Boise date +%H:%M:%S) | status lines $(git status --short | wc -l) | free $(fr) MB" >> $L
  done
else echo "not on $SHA: stop" >> $L; fi
git checkout -q $BR >> $L 2>&1
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/q471.done
