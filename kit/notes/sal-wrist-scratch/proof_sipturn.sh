#!/bin/sh
# The proof of the sip's turn (B4555), from the clean committed tree: the whole Sal set, then the men's two files, one at a time.
cd /home/user/workspace/VR-Poker
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/scene.sal. > /tmp/zz/set.sipturn.log 2>&1; echo "EXIT=$?" >> /tmp/zz/set.sipturn.log
touch /tmp/zz/set.sipturn.done
for f in men.salholdstands men.salglassbetween; do
  FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/$f > /tmp/zz/sipturn.$f.log 2>&1; echo "EXIT=$?" >> /tmp/zz/sipturn.$f.log
done
touch /tmp/zz/proof.sipturn.done
