#!/bin/bash
# SCRATCH: the rows that read red on the join's tree with my files, read on the join's tip alone (b9939e9f, nothing of mine laid in).
cd /tmp/wtJ; rm -f /tmp/don/parent.log /tmp/don/parent.done; git checkout -q --detach b9939e9f8932e40a0b189be4f89512ab22c40652 || exit 1
echo "tree $(git rev-parse HEAD) stray $(git status --short | wc -l) donnie rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12)" > /tmp/don/parent.log
npx vitest run --project unit tests/faces.laugh-squeeze.test.ts tests/faces.laugh.test.ts tests/faces.sal-laugh-eye-arch.test.ts tests/faces.smile-scowl.test.ts tests/faces.store.test.ts tests/faces.sal-whole-blink.test.ts tests/scene.men.holds.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' | grep -aE "Test Files|Tests |^ +× |^ +✓ .*holds|FAIL" | cut -c1-200 | sort -u >> /tmp/don/parent.log
git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/don/parent.done
