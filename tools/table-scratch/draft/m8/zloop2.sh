#!/bin/bash
cd /tmp/wt2
for i in $(seq 1 50); do
  npx vitest run --project unit tests/table.steady-alloc.test.ts -t "lack makes no list" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | rg -o "in its own frame [0-9.]+ MB" | head -1 >> /tmp/draft/m8/r17.out
done
for i in $(seq 1 24); do
  npx vitest run --project unit tests/table.steady-alloc.test.ts -t "throws that fast code away" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | rg -o "made fast [0-9]+ times and its fast code thrown away [0-9]+ times[^.]*" | cut -c1-200 >> /tmp/draft/m8/r20.out
done
echo done > /tmp/draft/m8/zloop2.flag
