#!/usr/bin/env bash
# one_test2.sh <name> <folder with the pair> <words of a test's name, a pattern> [workspace]: tests of tests/faces.head.vince.test.ts chosen by name, with the pair laid over the merge in /tmp/vh/join
# and, when the fourth word is "workspace", this tree's tests/faces.head.vince.test.ts and shape_pins.points.json laid over the merge's; the tree put back after. Its log is <name>.test.log beside it.
# A read of rows of the test file on a pair that is in no commit of the game; it is no gate. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; P=$2; L=/tmp/vh/rr/one.$N; cd "$G"; rm -f $L.done
git status --porcelain | grep -v node_modules > $L.before
cp "$P/vince-head.film.glb" "$P/vince-head.rough.glb" public/assets/men/
[ "${4:-}" = workspace ] && cp /home/user/workspace/VR-Poker/tests/faces.head.vince.test.ts tests/ && cp /home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/shape_pins.points.json pipeline/heads/vince/tripo/
sha256sum public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb tests/faces.head.vince.test.ts pipeline/heads/vince/tripo/shape_pins.json > $L.blobs; git ls-files --error-unmatch pipeline/heads/vince/tripo/shape_pins.points.json > /dev/null 2>&1; TR=$?
s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "$3" > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" > $L.result
git checkout -q -- public tests pipeline 2>/dev/null; [ $TR -ne 0 ] && rm -f pipeline/heads/vince/tripo/shape_pins.points.json
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
touch $L.done
