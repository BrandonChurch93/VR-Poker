#!/bin/bash
cd /tmp/wp/wt2
mkdir -p /tmp/wp/m63/lt
run(){ tag=$1; for s in 1987 2; do (npx tsx pipeline/look/bench/hands_tools/line_ticks.ts --seed $s --out /tmp/wp/m63/lt/${tag}_$s.json > /tmp/wp/m63/lt/${tag}_$s.log 2>&1) & done; wait; for s in 5 9; do (npx tsx pipeline/look/bench/hands_tools/line_ticks.ts --seed $s --out /tmp/wp/m63/lt/${tag}_$s.json > /tmp/wp/m63/lt/${tag}_$s.log 2>&1) & done; wait; }
run before
git apply /tmp/wp/m63/twohand.patch
run after
git checkout -q -- src/hands/system.ts
for s in 1987 2 5 9; do echo "seed $s: $(python3 pipeline/look/bench/hands_tools/line_ticks_cmp.py /tmp/wp/m63/lt/before_$s.json /tmp/wp/m63/lt/after_$s.json 2>&1 | tr '\n' ' ' | cut -c1-300)"; done > /tmp/wp/m63/lt/cmp.txt
echo "LTDONE $(git status --porcelain | wc -l)" >> /tmp/wp/m63/lt/cmp.txt
