#!/bin/sh
# The elbow by part on a window of ticks, on a link of the join's line (B4620). $1 the link, $2 LO, $3 HI.
cd /home/user/workspace/VR-Poker
h=$1
git checkout -q --detach $h || exit 9
python3 /tmp/zz/elbowtick_hook.py > /tmp/zz/et.$h.hook.log 2>&1 || { git checkout -q -- src/scenes/sal/built/man.ts; rm -f tests/zz.elbowtick.test.ts; git checkout -q agent/sal-sip-turn-on-wholestep; touch /tmp/zz/et.$h.done; exit 8; }
LO=$2 HI=$3 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.elbowtick -t "night.first seed 3: his right elbow's move" > /tmp/zz/et.$h.log 2>&1; echo "EXIT=$?" >> /tmp/zz/et.$h.log
git checkout -q -- src/scenes/sal/built/man.ts; rm -f tests/zz.elbowtick.test.ts
git checkout -q agent/sal-sip-turn-on-wholestep
touch /tmp/zz/et.$h.done
