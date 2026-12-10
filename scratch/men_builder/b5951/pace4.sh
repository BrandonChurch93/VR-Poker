#!/bin/bash
# B5951 (4): tests/men.pacestep with the faces' 2bad8517 taken out, then c1c16b694 as well. A read; no build kept.
# On 7ca88c0a1 (the commit that pinned the rows, Dec 8; over the join's 8bca9306, which holds both commits), since
# neither commit comes out of the tip 3d532969 without a conflict in src/faces/live.ts (19 later commits touch it).
cd /home/user/workspace/VR-Poker
B=out/work/men/b5951; R=$B/pace; D=$B/done.txt; mkdir -p $R
t() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
[ -n "$(git status --short)" ] && { echo "pace NOT STARTED: the tree is not clean $(t)" >> $D; exit 2; }
BACK=$(git rev-parse --abbrev-ref HEAD); BACKH=$(git rev-parse HEAD)
rd() { tag=$1; echo "DISK before pacestep $tag: $(free) MB $(t)" >> $D; (echo "TREE $(git rev-parse --short=8 HEAD) with what git status shows: $(git status --short | tr '\n' ';') live.ts $(git hash-object src/faces/live.ts | cut -c1-12), showcase.json $(git hash-object config/showcase.json | cut -c1-12), the test $(git hash-object tests/men.pacestep.test.ts | cut -c1-12)"; echo "START $(t)"; NO_COLOR=1 npx vitest run --project unit tests/men.pacestep.test.ts; echo "EXIT $? END $(t)") > $R/pacestep.$tag.raw.txt 2>&1; echo "pace $tag END $(t): $(rg 'Tests ' $R/pacestep.$tag.raw.txt | tr -s ' ')" >> $D; }
echo "PACE START $(t) from $BACK $BACKH, disk $(free) MB" >> $D
git checkout -q --detach 7ca88c0a1 || { echo "pace: checkout of 7ca88c0a1 FAILED $(t)" >> $D; exit 1; }
echo "on $(git rev-parse --short=8 HEAD) $(t), disk $(free) MB" >> $D
rd both_in
git restore --source=357718ba04a84e90a926f3f8aab072cfb533bce3 --worktree -- src/faces/live.ts
rd 2bad8517_out
git restore --source=a7c602ea4813e6a993d34f77442a0bcbaa447793 --worktree -- src/faces/live.ts config/showcase.json
rd both_out
git checkout -q -- . ; echo "the tree put back $(t): git status prints $(git status --short | wc -l) lines" >> $D
git checkout -q $BACK; echo "back on $(git rev-parse --abbrev-ref HEAD) $(git rev-parse --short=8 HEAD) $(t): git status prints $(git status --short | wc -l) lines, disk $(free) MB" >> $D
[ "$(git rev-parse HEAD)" = "$BACKH" ] && touch $B/pace.done
