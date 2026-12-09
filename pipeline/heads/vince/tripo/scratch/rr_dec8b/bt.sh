#!/usr/bin/env bash
# bt.sh <name> <folder with a pair, or "own" for the tree's own pair>: tests/faces.vince-pick-teeth-slit.browser.test.ts alone on the merge in /tmp/vh/join (the faces' owner's test, not edited),
# with the pair laid or with the tree's own head files; the tree put back after. A look to tell whether a red of pair x's gate stands on the join's own pair too. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; P=$2; L=/tmp/vh/rr/bt.$N; cd "$G"; rm -f $L.done
until [ -e /tmp/vh/rr/ns.done ]; do sleep 5; done
git status --porcelain | grep -v node_modules > $L.before
[ "$P" = own ] || cp "$P/vince-head.film.glb" "$P/vince-head.rough.glb" public/assets/men/
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > $L.blobs; git rev-parse HEAD > $L.base
s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.vince-pick-teeth-slit.browser.test.ts > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" > $L.result
git checkout -q -- public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
touch $L.done
