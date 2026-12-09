#!/usr/bin/env bash
# fc.sh <name> <commit>: tests/faces.config.test.ts alone on <commit>'s own tree (checked out detached in /tmp/vh/join), then the tree put back on what it held.
# For a red of the gate on a merge: does the row stand red on the other side's tip without my bytes. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; C=$2; L=/tmp/vh/rr/fc.$N; cd "$G"; rm -f $L.done
W=$(git rev-parse HEAD); echo $W > $L.was
git status --porcelain | grep -v node_modules > $L.before
git checkout -q --detach "$C"; git rev-parse HEAD > $L.base
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > $L.blobs
s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.config.test.ts > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" > $L.result
git checkout -q --detach "$W"
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
[ "$(git rev-parse HEAD)" = "$W" ] && echo "head back" >> $L.result
touch $L.done
