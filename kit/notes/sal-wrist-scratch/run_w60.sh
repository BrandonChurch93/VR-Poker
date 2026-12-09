#!/bin/sh
# B4857 (3): tests/men.wrists60 on the holds' builder's e965d5e7, a detached checkout, to find Vince's left wrist's longest step.
cd /home/user/workspace/VR-Poker
h=e965d5e7
git checkout -q --detach $h || { touch /tmp/zz/w60.done; exit 9; }
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/men.wrists60 > /tmp/zz/w60.$h.log 2>&1; echo "EXIT=$?" >> /tmp/zz/w60.$h.log
touch /tmp/zz/w60.done
