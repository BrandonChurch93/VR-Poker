#!/usr/bin/env bash
# Third row alone, turn about: a = e1cef6b8's letgo.ts, b = ff62ceae's (pre11).
cd /tmp/wt
cp src/scenes/table/letgo.ts /tmp/draft/m8/letgo.e1cef.ts
for i in $(seq 1 $1); do
  for w in a b; do
    if [ $w = a ]; then cp /tmp/draft/m8/letgo.e1cef.ts src/scenes/table/letgo.ts; else cp /tmp/draft/m8/letgo.pre11.ts src/scenes/table/letgo.ts; fi
    r=$(npx vitest run --project unit tests/table.steady-alloc.test.ts -t "makes at most 4 empty lists a call" 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | rg -o "the pass made [0-9.]+ MB, [0-9.]+ MB of them|Tests  .*" | tr '\n' ' ')
    echo "$w $i $r"
  done
done
cp /tmp/draft/m8/letgo.e1cef.ts src/scenes/table/letgo.ts
echo done
