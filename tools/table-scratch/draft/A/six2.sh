#!/usr/bin/env bash
# six2.sh <base> <tip>: scratch merge in /tmp/wg (never pushed), tsc, then the six files of join.oneglass each ALONE.
set -u
base="$1"; tip="$2"; L=/tmp/felt/g/sixl; rm -f $L.*; cd /tmp/wg
git checkout -q --detach "$base" || { echo "checkout failed" > $L.merge; date +%s > $L.done; exit 1; }
git merge --no-ff -q "$tip" -m "Scratch merge, never pushed: the table's ${tip:0:8} onto ${base:0:8}" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" > $L.merge 2>&1
echo "merge exit $? head $(git rev-parse HEAD) parents $(git rev-parse HEAD^1 HEAD^2 | tr '\n' ' ')" >> $L.merge
git status --short | head -20 >> $L.merge
echo "list $(git log -1 --format=%H -- public/audio/manifest.json)" >> $L.merge
npx tsc --noEmit -p . > $L.tsc 2>&1; echo "tsc exit $?" >> $L.tsc
for f in rough.2 rough.5 rough.9 film.2 film.5 film.9; do
  s=$(date +%s)
  npx vitest run tests/join.oneglass.$f.test.ts > $L.$f.log 2>&1
  echo "$f exit $? wall $(( $(date +%s) - s )) s" >> $L.times
done
date +%s > $L.done
