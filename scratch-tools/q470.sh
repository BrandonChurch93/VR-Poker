#!/bin/bash
# B5439 (3): tests/men.pacestep on the rows' own branch tip, on the link that laid them, and on that link's tree
# with src/faces/live.ts laid from each commit that touched it before the link. Restores the file; returns to the start branch.
cd /home/user/workspace/carryj || exit 1
L=/tmp/scratch/q470.log; O=/tmp/scratch/q470; mkdir -p $O; rm -f /tmp/scratch/q470.done
BR=$(git rev-parse --abbrev-ref HEAD)
fr() { df -m /home/user | tail -1 | awk '{print $4}'; }
echo "start $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $BR status lines $(git status --short | wc -l) free $(fr) MB pid $$" > $L
[ "$(git status --short | wc -l)" = "0" ] || { echo "tree not clean: stop" >> $L; touch /tmp/scratch/q470.done; exit 1; }
rd() { # name
  t0=$(date +%s)
  npx vitest run tests/men.pacestep.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' > $O/$1.txt
  echo "$1 | $(grep -E '^ +Tests ' $O/$1.txt | sed 's/^ *//') | $(( $(date +%s)-t0 )) s | $(grep -oE "expected '[0-9]+ of [0-9]+' to be '[0-9]+ of [0-9]+'" $O/$1.txt | tr '\n' ';') | status lines $(git status --short | wc -l) | free $(fr) MB" >> $L
}
for c in 68b8ae2a0 038301453; do
  git checkout -q --detach $c >> $L 2>&1 || { echo "checkout $c failed" >> $L; continue; }
  echo "now HEAD $(git rev-parse HEAD) status lines $(git status --short | wc -l)" >> $L
  t0=$(date +%s); npx tsc --noEmit > $O/tsc.$c.txt 2>&1; echo "tsc on $c | exit $? | lines $(wc -l < $O/tsc.$c.txt) | $(( $(date +%s)-t0 )) s" >> $L
  rd clean.$c
done
# on 038301453's tree: live.ts from each
if [ "$(git rev-parse --short=9 HEAD)" = "038301453" ]; then
  for v in 68b8ae2a0 85958ff03 c1c16b694 4c5e89b91 2bad8517b 712e1c03c; do
    git show $v:src/faces/live.ts > src/faces/live.ts
    echo "laid src/faces/live.ts of $v (blob $(git hash-object src/faces/live.ts | cut -c1-9)); the link's own blob $(git ls-tree HEAD src/faces/live.ts | awk '{print substr($3,1,9)}')" >> $L
    t0=$(date +%s); npx tsc --noEmit > $O/tsc.live.$v.txt 2>&1; echo "tsc with it | exit $? | lines $(wc -l < $O/tsc.live.$v.txt) | $(( $(date +%s)-t0 )) s" >> $L
    rd live.$v
  done
  git checkout -q -- src/faces/live.ts
fi
echo "after restore: status lines $(git status --short | wc -l)" >> $L
git checkout -q $BR >> $L 2>&1
echo "END $(TZ=America/Boise date +%H:%M:%S) HEAD $(git rev-parse HEAD) branch $(git rev-parse --abbrev-ref HEAD) status lines $(git status --short | wc -l) free $(fr) MB" >> $L
touch /tmp/scratch/q470.done
