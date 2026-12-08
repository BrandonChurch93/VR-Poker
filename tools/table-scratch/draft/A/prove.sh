#!/usr/bin/env bash
# prove.sh <name> <base commit> <tip>: scratch merge in /tmp/wg (never pushed), tsc, B446's three alone, then the rest of the battery.
set -u
name="$1"; base="$2"; tip="$3"; L=/tmp/felt/g/prove_$name
rm -f $L.*; cd /tmp/wg
git checkout -q --detach "$base" 2>/dev/null || { echo "checkout failed" > $L.merge; date +%s > $L.done; exit 1; }
git merge --no-ff -q "$tip" -m "Scratch merge, never pushed: the table's ${tip:0:8} onto ${base:0:8}" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" > $L.merge 2>&1
echo "merge exit $? head $(git rev-parse HEAD) parents $(git rev-parse HEAD^1 HEAD^2 | tr '\n' ' ')" >> $L.merge
git status --short | head -20 >> $L.merge
npx tsc --noEmit -p . > $L.tsc 2>&1; echo "tsc exit $?" >> $L.tsc
s=$(date +%s)
npx vitest run tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts > $L.three 2>&1
echo "three wall $(( $(date +%s) - s )) s" >> $L.three
(for f in $(cat /tmp/draft/A/battery56.files) tests/table.playerfan.test.ts tests/table.fanrow.test.ts tests/table.restcast.test.ts tests/table.far.test.ts; do case "$f" in tests/table.dealjoin.test.ts|tests/shop.economy-stress.test.ts|tests/hands.playthrough.test.ts) ;; *) [ -f "$f" ] && echo "$f";; esac; done) > $L.files
s=$(date +%s)
xargs npx vitest run < $L.files > $L.rest 2>&1
echo "rest wall $(( $(date +%s) - s )) s" >> $L.rest
date +%s > $L.done
