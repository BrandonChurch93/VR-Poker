#!/bin/bash
cd /tmp/wt
for i in $(seq 1 45); do
  npx vitest run --project unit tests/table.steady-alloc.test.ts -t "lack makes no list" > /tmp/draft/m8/ze_$i.txt 2>&1
  o=$(sed 's/\x1b\[[0-9;]*m//g' /tmp/draft/m8/ze_$i.txt | rg -o "ZZL own [0-9.]+" | head -1)
  echo "$i $o" >> /tmp/draft/m8/zloop.out
  if echo "$o" | rg -q "own 0\.[3-9]|own [1-9]"; then echo "MODE $i" >> /tmp/draft/m8/zloop.out; fi
done
echo done >> /tmp/draft/m8/zloop.out
