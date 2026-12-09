#!/usr/bin/env bash
# gate1.sh <name> <folder with the pair>: tests/faces.head.vince.test.ts alone, the pair laid over f4a01da7 in /dev/shm/vh/g2 exactly as gate2.sh lays it; the tree is put back after.
set -u; R=/home/user/workspace/VR-Poker; G=/dev/shm/vh/g2; N=$1; P=$2; cd "$G"
git status --porcelain | grep -v node_modules > /tmp/vh/rr/gate1.$N.before
cp "$P/vince-head.film.glb" "$P/vince-head.rough.glb" public/assets/men/
cp "$R/tests/faces.head.vince.test.ts" tests/faces.head.vince.test.ts
mkdir -p pipeline/heads/vince/tripo/built; cp "$R/pipeline/heads/vince/presets.json" pipeline/heads/vince/presets.json; cp "$R"/pipeline/heads/vince/tripo/*.json pipeline/heads/vince/tripo/; cp "$P/fit_head.json" pipeline/heads/vince/tripo/built/fit_head.json || echo "NO fit_head.json" > /tmp/vh/rr/gate1.$N.nofit
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/fit_head.json > /tmp/vh/rr/gate1.$N.blobs
s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts > /tmp/vh/rr/gate1.$N.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" > /tmp/vh/rr/gate1.$N.result
rg "^ FAIL " /tmp/vh/rr/gate1.$N.test.log | sort -u > /tmp/vh/rr/gate1.$N.reds.txt
git checkout -q -- public tests pipeline 2>/dev/null
comm -13 <(sort /tmp/vh/rr/gate1.$N.before) <(git status --porcelain | grep -v node_modules | sort) | awk '$1=="??"{print $2}' | xargs -r rm -rf
git status --porcelain | grep -v node_modules > /tmp/vh/rr/gate1.$N.after; cmp -s /tmp/vh/rr/gate1.$N.before /tmp/vh/rr/gate1.$N.after && echo "tree back" >> /tmp/vh/rr/gate1.$N.result || echo "TREE NOT BACK" >> /tmp/vh/rr/gate1.$N.result
touch /tmp/vh/rr/gate1.$N.done
