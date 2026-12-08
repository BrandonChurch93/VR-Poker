#!/bin/bash
# the three long rows, each alone
for f in table.dealjoin shop.economy-stress hands.playthrough; do
  npx vitest run --project unit tests/$f.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "Tests  |Duration" | tr '\n' ' ' | sed "s/^/$f: /"; echo
done
