#!/usr/bin/env bash
# joiner_only.sh <name> <joiner tip> <my tip>: scratch merge on the joiner's tree alone (never pushed), tsc, B446's three alone, the table's draw files.
set -u
name="$1"; base="$2"; tip="$3"; L=/tmp/felt/g/jo_$name
rm -f $L.*; cd /tmp/wg
git checkout -q --detach "$base" || { echo "checkout failed" > $L.merge; date +%s > $L.done; exit 1; }
git merge --no-ff -q "$tip" -m "Scratch merge, never pushed: the table's ${tip:0:8} onto the joiner's ${base:0:8}" -m "Co-authored-by: Perplexity <noreply@perplexity.ai>" > $L.merge 2>&1
echo "merge exit $? head $(git rev-parse HEAD) parents $(git rev-parse HEAD^1 HEAD^2 | tr '\n' ' ')" >> $L.merge
git status --short | head -20 >> $L.merge
npx tsc --noEmit -p . > $L.tsc 2>&1; echo "tsc exit $?" >> $L.tsc
s=$(date +%s)
npx vitest run tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts > $L.three 2>&1
echo "three wall $(( $(date +%s) - s )) s" >> $L.three
npx vitest run tests/table.onedraw.test.ts tests/table.pbr-and-budget.test.ts tests/table.built.test.ts tests/table.disposal.test.ts tests/table.draw.test.ts tests/table.tier-and-engine.test.ts tests/table.shopdraws.test.ts tests/ui.ranking-card.test.ts tests/ui.ranking.folded.test.ts tests/ui.ranking.held.test.ts tests/join.glass.test.ts tests/scene.men.holds.test.ts > $L.rest 2>&1
date +%s > $L.done
