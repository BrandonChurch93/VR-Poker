#!/bin/sh
# The proof of the guard of the mix (B4620), from the clean committed tree da39f984: the whole Sal set, then the two files of the men, one at a time.
cd /home/user/workspace/VR-Poker
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/scene.sal. > /tmp/zz/set.guardway.log 2>&1; echo "EXIT=$?" >> /tmp/zz/set.guardway.log
touch /tmp/zz/set.guardway.done
for f in men.salholdstands men.salglassbetween; do
  FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/$f > /tmp/zz/guardway.$f.log 2>&1; echo "EXIT=$?" >> /tmp/zz/guardway.$f.log
done
touch /tmp/zz/proof.guardway.done
