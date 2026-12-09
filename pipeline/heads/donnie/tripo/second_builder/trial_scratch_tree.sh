#!/bin/bash
# trial_scratch_tree.sh K DEST [RR]: a scratch tree OUTSIDE this tree for a PRINT of a TRIAL pair's readings (B4495: the rows that
# have no reading of trial y1's files, read for them with no bar moved and nothing committed to the tests). It adds a detached,
# sparse worktree of this branch's tip at DEST (only pipeline/heads/donnie/tripo and the top files; sparse from its first command),
# lays the trial's two raw head files /dev/shm/t/K.{film,rough}.glb in ITS folder, points its copies of this folder's scripts at
# itself (/home/user/workspace/VR-Poker -> DEST) and at scratch of its own (/tmp/rr -> RR, /dev/shm/rr3 -> RR3; RR defaults to
# /tmp/K"rr"), and links this tree's node_modules. The folder's reread scripts then run THERE as they stand here, on the trial's
# files, and suite_rows.py --dir DEST/pipeline/heads/donnie/tripo reads the rows on them. It changes nothing in this tree's files
# (git keeps the worktree's entry under .git/worktrees). Take it away with: git worktree remove --force DEST.
K=${1:?K}; DEST=${2:?DEST}; RR=${3:-/tmp/${K}rr}; here="$(cd "$(dirname "$0")/.." && pwd)"; top="$(git -C "$here" rev-parse --show-toplevel)"
[ -e "$DEST" ] && { echo "$DEST is there already"; exit 1; }
for t in film rough; do [ -f /dev/shm/t/$K.$t.glb ] || { echo "no /dev/shm/t/$K.$t.glb"; exit 1; }; done
git -C "$top" worktree add --no-checkout --detach "$DEST" HEAD > /dev/null 2>&1 || { echo "worktree add failed"; exit 1; }
cd "$DEST" && git sparse-checkout init --cone && git sparse-checkout set pipeline/heads/donnie/tripo && git checkout > /dev/null 2>&1 || exit 1
F=$DEST/pipeline/heads/donnie/tripo; cd $F || exit 1
for t in film rough; do cp /dev/shm/t/$K.$t.glb donnie-head.$t.glb; done
for f in $(grep -l -E "$top|/tmp/rr|/dev/shm/rr3" *.sh *.py second_builder/*.sh second_builder/*.py 2>/dev/null); do sed -i "s#$top#$DEST#g; s#/tmp/rr\b#$RR#g; s#/dev/shm/rr3#${RR}3#g" $f; done
ln -s "$top/node_modules" "$DEST/node_modules"; mkdir -p $RR/s ${RR}3
echo "$DEST at $(git rev-parse --short HEAD): film $(sha256sum donnie-head.film.glb | cut -c1-8) rough $(sha256sum donnie-head.rough.glb | cut -c1-8); differ $(git status --short | wc -l) skip-worktree $(git -C "$DEST" ls-files -v | grep -c '^S'); scratch $RR ${RR}3; this tree differ $(git -C "$top" status --short | wc -l)"
