#!/usr/bin/env bash
# gate5.sh <name> <folder with the pair>: as gate4.sh (B1474's gate with the pair and the branch's test file laid over the merge in /tmp/vh/join), and then, with the same
# pair still laid, B446's three (tests/table.dealjoin, tests/shop.economy-stress, tests/hands.playthrough); the tree is put back after. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; P=$2; L=/tmp/vh/rr/gate5.$N; cd "$G"
git status --porcelain | grep -v node_modules > $L.before
git rev-parse HEAD > $L.base; git log -1 --format='%P' HEAD > $L.parents
cp "$P/vince-head.film.glb" "$P/vince-head.rough.glb" public/assets/men/
cp "$P/fit_head.json" pipeline/heads/vince/tripo/built/fit_head.json
cp /home/user/workspace/VR-Poker/tests/faces.head.vince.test.ts tests/faces.head.vince.test.ts
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > $L.blobs
s=$(date +%s); npx tsc --noEmit -p . > $L.tsc.log 2>&1; echo "tsc $? in $(( $(date +%s) - s )) s" > $L.result
s=$(date +%s); NO_COLOR=1 npx vitest run $(ls tests/faces.*.test.ts) tests/talk.mouth-drawn.test.ts $(ls tests/scene.vince*.test.ts tests/scene.men.*.test.ts 2>/dev/null) > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" >> $L.result
rg "^ FAIL " $L.test.log | sort -u > $L.reds.txt
s=$(date +%s); NO_COLOR=1 npx vitest run tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts > $L.three.log 2>&1; echo "the three: vitest $? in $(( $(date +%s) - s )) s" >> $L.result
git checkout -q -- public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
touch $L.done
