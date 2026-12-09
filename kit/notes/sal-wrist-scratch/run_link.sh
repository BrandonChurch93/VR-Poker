#!/bin/sh
# One link of the join's line: tests/scene.sal.body-wholestep, the rows of night.first seed 3 alone (the lead's B4620).
cd /home/user/workspace/VR-Poker
h=$1
git checkout -q --detach $h || exit 9
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/scene.sal.body-wholestep -t "night.first seed 3" > /tmp/zz/link.$h.log 2>&1; echo "EXIT=$?" >> /tmp/zz/link.$h.log
git checkout -q agent/sal-sip-turn-on-wholestep
touch /tmp/zz/link.$h.done
