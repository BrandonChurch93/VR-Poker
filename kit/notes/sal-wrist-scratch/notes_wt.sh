#!/bin/sh
# The notes commit on the agent branch (B3599, B3626 (2)): scratch tools only, in a commit of their own.
cd /home/user/workspace/VR-Poker
set -e
test -z "$(git status --short)" || { echo "TREE NOT CLEAN"; exit 3; }
git checkout -q agent/sal-body-wholestep-on-inhand
D=kit/notes/sal-wrist-scratch
for f in heights.over-e766.diff reach_guards.sh potab_heights.sh potab_heights3.sh mend_wristtree.py wristtree.trial.diff potab_wristtree.sh zz.bodytree.test.ts bodytree_ab.sh bodytree_seeds.sh row_wristtree.py bones_wt.sh zz.pot.test.ts px_wt.sh carry_wt.sh chain_wt.sh notes_wt.sh; do cp /tmp/zz/$f $D/$f; done
cat /tmp/zz/readme.wt.md >> $D/README.md
git add $D
git status --short | cut -c1-100
