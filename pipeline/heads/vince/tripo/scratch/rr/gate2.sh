#!/usr/bin/env bash
# gate2.sh <name> <folder with the pair>: B1474's gate (tsc; all tests/faces.*.test.ts; tests/talk.mouth-drawn.test.ts; all scene tests of Vince) with the pair laid over agent/whole-game-upper f4a01da7 in /dev/shm/vh/g2, my test file and number files laid in as run_gate.sh did; the tree is put back after. Nothing may run beside it.
set -u; R=/home/user/workspace/VR-Poker; G=/dev/shm/vh/g2; N=$1; P=$2; cd "$G"
git status --porcelain | grep -v node_modules > /tmp/vh/rr/gate2.$N.before
git rev-parse HEAD > /tmp/vh/rr/gate2.$N.base; git -C $R rev-parse HEAD > /tmp/vh/rr/gate2.$N.mine
cp "$P/vince-head.film.glb" "$P/vince-head.rough.glb" public/assets/men/
cp "$R/tests/faces.head.vince.test.ts" tests/faces.head.vince.test.ts
mkdir -p pipeline/heads/vince/tripo/built; cp "$R/pipeline/heads/vince/presets.json" pipeline/heads/vince/presets.json; cp "$R"/pipeline/heads/vince/tripo/*.json pipeline/heads/vince/tripo/; cp "$P/fit_head.json" pipeline/heads/vince/tripo/built/fit_head.json
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > /tmp/vh/rr/gate2.$N.blobs
s=$(date +%s); npx tsc --noEmit -p . > /tmp/vh/rr/gate2.$N.tsc.log 2>&1; echo "tsc $? in $(( $(date +%s) - s )) s" > /tmp/vh/rr/gate2.$N.result
s=$(date +%s); NO_COLOR=1 npx vitest run $(ls tests/faces.*.test.ts) tests/talk.mouth-drawn.test.ts $(ls tests/scene.vince*.test.ts tests/scene.men.*.test.ts 2>/dev/null) > /tmp/vh/rr/gate2.$N.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" >> /tmp/vh/rr/gate2.$N.result
rg "^ FAIL " /tmp/vh/rr/gate2.$N.test.log | sort -u > /tmp/vh/rr/gate2.$N.reds.txt
git status --porcelain | grep -v node_modules > /tmp/vh/rr/gate2.$N.during
git checkout -q -- public tests pipeline 2>/dev/null
comm -13 <(sort /tmp/vh/rr/gate2.$N.before) <(git status --porcelain | grep -v node_modules | sort) | awk '$1=="??"{print $2}' | xargs -r rm -rf
git status --porcelain | grep -v node_modules > /tmp/vh/rr/gate2.$N.after; cmp -s /tmp/vh/rr/gate2.$N.before /tmp/vh/rr/gate2.$N.after && echo "tree back" >> /tmp/vh/rr/gate2.$N.result || echo "TREE NOT BACK" >> /tmp/vh/rr/gate2.$N.result
touch /tmp/vh/rr/gate2.$N.done
