#!/bin/sh
# The named mend as a scratch on a link of the join's line: tests/scene.sal.body-wholestep, the rows of one seed. $1 link, $2 seed.
cd /home/user/workspace/VR-Poker
h=$1; seed=$2
git checkout -q --detach $h || exit 9
python3 /tmp/zz/mend_guardway.py > /tmp/zz/gw.$h.$seed.hook.log 2>&1 && {
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/scene.sal.body-wholestep -t "night.first seed $seed:" > /tmp/zz/gw.$h.$seed.log 2>&1; echo "EXIT=$?" >> /tmp/zz/gw.$h.$seed.log; }
git checkout -q -- src/scenes/sal/built/man.ts
git checkout -q agent/sal-sip-turn-on-wholestep
touch /tmp/zz/gw.$h.$seed.done
