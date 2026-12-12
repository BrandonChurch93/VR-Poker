#!/bin/bash
# bake.sh '<json>' : restore committed bodies, lay facing with SAL_FACING, yields, roughcloth; then the edges row
cd /home/user/workspace/vr
git checkout -- public/assets/men/sal-body.film.glb public/assets/men/sal-body.rough.glb src/scenes/sal/built/rough.cloth.json
export SAL_FACING="$1"
npx tsx scripts/mend-sal-shirt-facing.mts 2>&1 | rg -o "farthest [0-9.]+ mm"
npx tsx scripts/add-sal-collar-yield.mts >/dev/null 2>&1
npm run sal:roughcloth >/dev/null 2>&1
unset SAL_FACING
npx vitest run tests/scene.sal.collar-yield-edges 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | rg -a "AssertionError|Tests " | cut -c1-140
