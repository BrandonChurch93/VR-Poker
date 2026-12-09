#!/bin/sh
# Carries f2cd33c9, caca693e, d34c91db, 4bbe573d alone to agent/sal-wrist-lay (no notes, no night row).
# The approved check and tsc stand before each carried commit (B4109).
cd /home/user/workspace/VR-Poker
set -e
test -z "$(git status --short)" || { echo "TREE NOT CLEAN"; exit 3; }
git checkout -q agent/sal-wrist-lay
for h in f2cd33c9 caca693e d34c91db 4bbe573d; do
  git cherry-pick -n $h
  test -z "$(git status --short references/approved)" || { echo "APPROVED TOUCHED"; exit 4; }
  n=$(cd references/approved && sha256sum -c MANIFEST.sha256 | grep -c ': OK$')
  test "$n" = 15 || { echo "APPROVED $n"; exit 5; }
  npx tsc --noEmit > /tmp/zz/tsc.carry.$h.log 2>&1 && t=0 || t=$?
  echo "$h approved 15 OK tsc=$t"
  # the red row's commit is carried red on purpose (the row first, seen failing); tsc must still be 0
  test "$t" = 0 || { echo "TSC NOT 0 on $h"; exit 6; }
  { git log -1 --format=%B $h | sed '/^Co-authored-by: Perplexity/d' | sed -e :a -e '/^\n*$/{$d;N;ba' -e '}'
    echo
    echo "Carried here alone for the joiner from $h on agent/sal-body-wholestep-on-inhand (the same change; no notes and no night row on this branch)."
    echo
    echo "Co-authored-by: Perplexity <noreply@perplexity.ai>"
  } > /tmp/zz/msg.carry.$h.txt
  git -c user.name="Brandon Church" -c user.email="200545962+BrandonChurch93@users.noreply.github.com" commit -q -F /tmp/zz/msg.carry.$h.txt
  echo "$h -> $(git rev-parse --short=8 HEAD) files: $(git show --stat --format= HEAD | tail -1)"
done
git status --short | wc -l
git log --oneline -6 | cut -c1-110
