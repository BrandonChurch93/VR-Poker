#!/bin/sh
# B4791 (4): the right elbow's two rows on seed 3, read on e71f625f itself, then tick 81919 by the reading tool.
cd /home/user/workspace/VR-Poker
h=e71f625f
back=agent/sal-guard-way-on-sipturn
git checkout -q --detach $h || { touch /tmp/zz/e71.done; exit 9; }
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/scene.sal.body-wholestep -t "night.first seed 3" > /tmp/zz/link.$h.log 2>&1; echo "EXIT=$?" >> /tmp/zz/link.$h.log
if python3 /tmp/zz/elbowtick_hook.py > /tmp/zz/et.$h.hook.log 2>&1; then
  LO=81915 HI=81922 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.elbowtick -t "night.first seed 3: his right elbow's move" > /tmp/zz/et.$h.log 2>&1; echo "EXIT=$?" >> /tmp/zz/et.$h.log
else
  echo "HOOK FAILED" > /tmp/zz/et.$h.log
fi
git checkout -q -- src/scenes/sal/built/man.ts; rm -f tests/zz.elbowtick.test.ts
git checkout -q $back
touch /tmp/zz/e71.done
