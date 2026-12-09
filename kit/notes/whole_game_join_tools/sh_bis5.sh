#!/bin/sh
# Sal's head files alone (unit) on the film mend's link (fb8e19e9), in /tmp/wt/bis, beside the chain's unit steps
cd /tmp/wt/bis || exit 9
[ -z "$(git status --short)" ] || { echo "bis dirty" > /tmp/sh_bis5.done; exit 7; }
X=$(cat /tmp/SB5.sha)
git checkout -q --detach $X || { echo "checkout $X failed" > /tmp/sh_bis5.done; exit 8; }
s=$(TZ=America/Boise date +%H:%M:%S)
npx vitest run --project unit tests/head.sal- tests/faces.blind-sheet-tool.test.ts tests/faces.shapes-left-out.test.ts tests/scene.sal.b2518-brow-fold-nostril.test.ts tests/scene.sal.b2763-eyeball-radial-guard.test.ts tests/scene.sal.jaw-open-parity.test.ts tests/scene.sal.k4-brow-and-skin.test.ts tests/scene.sal.lid-edge-and-glint.test.ts tests/scene.sal.lip-rim.test.ts tests/scene.sal.lip-seam-parity.test.ts tests/scene.sal.rough-albedo-card.test.ts tests/scene.sal.rough-lid-dots-and-crease.test.ts tests/scene.sal.rough-shape-parity.test.ts tests/world.eyespoint.test.ts tests/scene.sal.collar-cap.test.ts --reporter=default --reporter=json --outputFile=/tmp/sh_bis5_$X.json > /tmp/sh_bis5_$X.log 2>&1; R=$?
echo "$X began $s ended $(TZ=America/Boise date +%H:%M:%S) exit $R: $(sed 's/\x1b\[[0-9;]*m//g' /tmp/sh_bis5_$X.log | grep -E 'Test Files|^ +Tests |Duration' | sed 's/  */ /g' | tr '\n' ';' | cut -c1-240); status $(git status --short | wc -l)" > /tmp/sh_bis5.done
