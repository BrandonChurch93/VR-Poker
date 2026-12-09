#!/bin/bash
# usage: q256.sh <sha> <name> <items...>   items: check | probe | tests/<file>   on the sha detached and clean in carryj; back to trial/donnie-headfall at the end
cd /home/user/workspace/carryj || exit 1
SHA=$1; N=$2; shift 2; L=/tmp/scratch/$N.log; O=/tmp/scratch/$N; mkdir -p $O; rm -f /tmp/scratch/$N.done
BR=trial/donnie-headfall
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB pid $$" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/$N.done; exit 1; }
git checkout -q --detach $SHA >> $L 2>&1
[ "$(git rev-parse HEAD)" = "$(git rev-parse $SHA)" ] || { echo "not on the sha: stop" >> $L; git checkout -q $BR; touch /tmp/scratch/$N.done; exit 1; }
echo "now HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l)" >> $L
t0=$(date +%s); npx tsc --noEmit > $O/tsc.txt 2>&1; echo "tsc | exit $? | lines $(wc -l < $O/tsc.txt) | $(( $(date +%s)-t0 )) s" >> $L
for it in "$@"; do
  t0=$(date +%s); a=$(fr)
  case $it in
    headtable) npx tsx src/scenes/men/headtable.tool.ts --check > $O/headtable.txt 2>&1; echo "headtable --check | exit $? | $(tail -n 1 $O/headtable.txt | cut -c1-70) | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l)" >> $L ;;
    cuts) npx tsx src/scenes/men/sipyaw.tool.ts --cuts --check > $O/cutscheck.txt 2>&1; echo "sipyaw --cuts --check | exit $? | $(tail -n 1 $O/cutscheck.txt | cut -c1-70) | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l)" >> $L ;;
    check) npx tsx src/scenes/men/sipyaw.tool.ts --check > $O/check.txt 2>&1; echo "sipyaw --check | exit $? | $(tail -n 1 $O/check.txt | cut -c1-70) | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l)" >> $L ;;
    probe) cp /tmp/scratch/zz.probe3886.test.ts tests/zz.probe3886.test.ts
           npx vitest run tests/zz.probe3886.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > $O/probe.txt
           rm -f tests/zz.probe3886.test.ts
           echo "probe | $(grep -E '^ +Tests ' $O/probe.txt | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | status lines $(git status --short | wc -l)" >> $L ;;
    *) b=$(basename $it .test.ts)
       npx vitest run $it 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > $O/$b.txt
       echo "$b | $(grep -E '^ +Tests ' $O/$b.txt | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | free $a -> $(fr) MB" >> $L ;;
  esac
done
git checkout -q $BR >> $L 2>&1
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/$N.done
