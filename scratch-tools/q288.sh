#!/bin/bash
# usage: q288.sh <sha> <name> <waitmarker|-> <scratch file> ...   each scratch file is copied to tests/zz.<basename>, run alone, removed
cd /home/user/workspace/carryj || exit 1
SHA=$1; N=$2; WAIT=$3; shift 3; L=/tmp/scratch/$N.log; O=/tmp/scratch/$N; mkdir -p $O; rm -f /tmp/scratch/$N.done
[ "$WAIT" = "-" ] || until [ -e "$WAIT" ]; do sleep 3; done
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB pid $$" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/$N.done; exit 1; }
BR=$(git rev-parse --abbrev-ref HEAD)
git checkout -q --detach $SHA >> $L 2>&1
[ "$(git rev-parse HEAD)" = "$(git rev-parse $SHA)" ] || { echo "not on the sha: stop" >> $L; git checkout -q $BR; touch /tmp/scratch/$N.done; exit 1; }
echo "now HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l)" >> $L
for F in "$@"; do
  B=$(basename $F); T=tests/$B; t0=$(date +%s)
  cp $F $T
  npx vitest run $T 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > $O/$B.txt
  rm -f $T
  echo "$B | $(grep -E '^ +Tests ' $O/$B.txt | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l) | free $(fr) MB" >> $L
done
git checkout -q $BR >> $L 2>&1
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/$N.done
