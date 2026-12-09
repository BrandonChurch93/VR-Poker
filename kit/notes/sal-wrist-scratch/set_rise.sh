#!/bin/sh
# (f) of B4757 (1): the whole Sal set on fc77bcca + the scratch mend (STAGE=mend, the table begun on step 5), uncommitted.
cd /home/user/workspace/VR-Poker
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/scene.sal. --reporter=default --reporter=json --outputFile.json=/tmp/zz/set.rise2.json > /tmp/zz/set.rise2.log 2>&1; echo "EXIT=$?" >> /tmp/zz/set.rise2.log
touch /tmp/zz/set.rise2.done
