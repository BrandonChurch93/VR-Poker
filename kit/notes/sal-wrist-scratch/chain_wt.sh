#!/bin/sh
# One run at a time: the night row alone on 4bbe573d; scratch merge of the lay tip with the pushed upper, tsc,
# B446's three; the Sal set on the lay tip 1eb5f553. Marks its steps in /tmp/m377.steps.
cd /home/user/workspace/VR-Poker
E="FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men"
S=/tmp/m377.steps
step() { echo "$(TZ=America/Boise date '+%-I:%M:%S %p') $*" >> $S; }
test -z "$(git status --short)" || { step "TREE NOT CLEAN at start"; touch /tmp/m377.done; exit 3; }
git checkout -q agent/sal-body-wholestep-on-inhand || { step "checkout agent failed"; touch /tmp/m377.done; exit 3; }
step "night row alone on $(git rev-parse --short=8 HEAD) begins"
env $E npx vitest run --project unit tests/scene.sal.draw-cost-night.test.ts > /tmp/m377.night.log 2>&1; echo "EXIT=$?" >> /tmp/m377.night.log
step "night row done"
git checkout -q -B tmp/merge-69 1eb5f553 || { step "checkout merge-69 failed"; touch /tmp/m377.done; exit 3; }
git -c user.name="Brandon Church" -c user.email="200545962+BrandonChurch93@users.noreply.github.com" merge -q --no-ff baecaeab -m "Scratch merge (never pushed): agent/sal-wrist-lay 1eb5f553 with agent/whole-game-upper baecaeab

Co-authored-by: Perplexity <noreply@perplexity.ai>" > /tmp/m377.merge.log 2>&1 || { step "MERGE FAILED"; git merge --abort; git checkout -q agent/sal-wrist-lay; touch /tmp/m377.done; exit 4; }
step "merge $(git rev-parse --short=8 HEAD) status lines $(git status --short | wc -l)"
npx tsc --noEmit > /tmp/m377.tsc.log 2>&1; step "tsc on merge = $?"
for f in table.dealjoin shop.economy-stress hands.playthrough; do
  env $E npx vitest run --project unit tests/$f > /tmp/m377.$f.log 2>&1; echo "EXIT=$?" >> /tmp/m377.$f.log
  step "$f done"
done
git checkout -q agent/sal-wrist-lay || { step "checkout lay failed"; touch /tmp/m377.done; exit 3; }
step "Sal set on $(git rev-parse --short=8 HEAD) begins, status lines $(git status --short | wc -l)"
env $E npx vitest run --project unit tests/scene.sal. > /tmp/m377.salset.log 2>&1; echo "EXIT=$?" >> /tmp/m377.salset.log
step "Sal set done"
touch /tmp/m377.done
