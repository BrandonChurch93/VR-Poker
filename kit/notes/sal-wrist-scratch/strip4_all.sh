#!/bin/sh
# The fourth way's strip: rough in one run, film in runs of four stills (each under its own 10-minute limit).
cd /home/user/workspace/VR-Poker
: > /tmp/zz/strip4.exits
TIER=rough FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.foldstrip4 > /tmp/zz/strip4.rough.txt 2>&1
echo "rough exit=$?" >> /tmp/zz/strip4.exits
for plan in "today:6,7,8,9" "today:10,11,12,13" "move:6,7,8,9" "move:10,11,12,13"; do
  n=$(echo "$plan" | tr ':,' '..')
  PLAN="$plan" TIER=film FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/zz.foldstrip4 > /tmp/zz/strip4.film.$n.txt 2>&1
  echo "$plan exit=$?" >> /tmp/zz/strip4.exits
done
touch /tmp/zz/strip4.done
