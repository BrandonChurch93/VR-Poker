#!/bin/bash
# the three long rows, each alone
cd /home/user/workspace/vr
for f in table.dealjoin shop.economy-stress hands.playthrough; do
  FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/$f.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "Test Files|Tests  |Duration| × " | tr '\n' ' ' | sed "s/^/$f: /"; echo
done
