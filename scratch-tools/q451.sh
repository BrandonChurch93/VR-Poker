#!/bin/bash
# usage: q451.sh <name> <sha> <probe file in /tmp/scratch/p11> <copy1> <copy2>   a scratch probe with two hooked copies on the sha, clean, in carryj
N=$1; SHA=$2; PR=$3; C1=$4; C2=$5; L=/tmp/scratch/$N.log; rm -f /tmp/scratch/$N.done
cd /home/user/workspace/carryj || exit 1
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l) free $(fr) MB pid $$" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/$N.done; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD); t0=$(date +%s)
git checkout -q --detach $SHA >> $L 2>&1
if [ "$(git rev-parse HEAD)" = "$(git rev-parse $SHA)" ]; then
  cp $C1 $C2 /tmp/scratch/p11/$PR tests/
  npx tsc --noEmit > /tmp/scratch/$N.tsc.txt 2>&1; TS=$?
  [ $TS = 0 ] && npx vitest run tests/$PR 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > /tmp/scratch/$N.txt
  rm -f tests/$PR tests/$(basename $C1) tests/$(basename $C2)
  echo "$PR on $(git rev-parse HEAD) | tsc exit $TS | $(grep -E '^ +Tests ' /tmp/scratch/$N.txt 2>/dev/null | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l) | free $(fr) MB" >> $L
else echo "not on $SHA: stop" >> $L; fi
git checkout -q $BR >> $L 2>&1
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/$N.done
