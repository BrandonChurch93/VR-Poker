#!/usr/bin/env bash
# p39.sh <name> <base> <tip>: scratch merge in /tmp/wg (never pushed), the fan drawn on both tiers (2 processes), stills to /tmp/felt/p39/<name>/.
set -u
name="$1"; base="$2"; tip="$3"; O=/tmp/felt/p39/$name; rm -rf $O; mkdir -p $O; cd /tmp/wg
git checkout -q --detach "$base" && git merge --no-ff -q "$tip" -m "Scratch merge, never pushed: the table's ${tip:0:8} onto ${base:0:8}" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" > $O/merge.log 2>&1
echo "merge exit $? head $(git rev-parse HEAD) parents $(git rev-parse HEAD^1 HEAD^2 | tr '\n' ' ')" >> $O/merge.log
git status --short | head >> $O/merge.log
rm -rf out/work/table_pass39
tool=/home/user/workspace/VR-Poker/pipeline/look/bench/table_pass39/fanview.mjs
[ -f pipeline/look/bench/table_pass39/fanview.mjs ] && tool=pipeline/look/bench/table_pass39/fanview.mjs
echo "tool $tool" >> $O/merge.log
(node $tool --repo /tmp/wg --name fan --tier film > $O/film.log 2>&1; echo "exit $?" >> $O/film.log) &
(node $tool --repo /tmp/wg --name fan --tier rough > $O/rough.log 2>&1; echo "exit $?" >> $O/rough.log) &
wait
cp out/work/table_pass39/* $O/ 2>/dev/null
git status --short | head >> $O/merge.log
date +%s > $O/done
