#!/usr/bin/env bash
# ew.sh <name> <folder with a pair, or "own">: tests/world.vince.eyewhite.test.ts alone (the light's test, not edited) on the merge in /tmp/vh/join with the pair laid or the tree's own
# head files; the tree put back after. For the lead's B4261 (2): which bytes move the film row of the white at the viewer's left. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; P=$2; L=/tmp/vh/rr/ew.$N; cd "$G"; rm -f $L.done
git status --porcelain | grep -v node_modules > $L.before
[ "$P" = own ] || cp "$P/vince-head.film.glb" "$P/vince-head.rough.glb" public/assets/men/
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > $L.blobs; git rev-parse HEAD > $L.base
s=$(date +%s); NO_COLOR=1 npx vitest run tests/world.vince.eyewhite.test.ts > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" > $L.result
git checkout -q -- public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
touch $L.done
