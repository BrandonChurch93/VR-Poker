#!/usr/bin/env bash
# one_test.sh <name> <folder with the pair> <words of a test's name>: one test of tests/faces.head.vince.test.ts with the pair laid over the merge in /tmp/vh/join, the tree put back after.
# A look before a pair is made from a clean commit; it is no gate and no row comes of it. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; P=$2; L=/tmp/vh/rr/one.$N; cd "$G"; rm -f $L.done
git status --porcelain | grep -v node_modules > $L.before
cp "$P/vince-head.film.glb" "$P/vince-head.rough.glb" public/assets/men/
s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "$3" > $L.test.log 2>&1; echo "vitest $? in $(( $(date +%s) - s )) s" > $L.result
git checkout -q -- public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; cmp -s $L.before $L.after && echo "tree back" >> $L.result || echo "TREE NOT BACK" >> $L.result
touch $L.done
