#!/bin/sh
# The lead's B4156 (3): the restated reach row's two guards, each seen failing once, on scratch (never committed).
# Run from the repo's root on agent/sal-wrist-reachrows (e8085ade), tree clean. $1 = 100 | none.
# 100:  the night's read is stopped at 90 off-step ticks and seed 2's least is set to 0 (the guard of the night's
#       least, 40,000, stands before the guard of 100 and would fail first; so the 100 guard can only be reached so).
# none: the share read from his draw is held at null, so it changes on no tick.
# Only the test file is edited; no source file. The file is restored at the end.
F=tests/scene.vince.body-wholestep.test.ts
case "$1" in
  100)  sed -i 's/while (!world.game.over) {/while (!world.game.over \&\& out.off < 90) {/; s/\[2, 40_000, 300_000, true\]/[2, 0, 300_000, true]/' $F ;;
  none) sed -i 's/const share = shown.reached ? shown.reached.share : null;/const share = (shown ? null : null) as number | null;/' $F ;;
  *) echo "100 or none"; exit 2 ;;
esac
git diff --stat -- $F | cat
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project unit tests/scene.vince.body-wholestep -t "seed 2: his reach" > /tmp/zz/guard.$1.log 2>&1
echo "EXIT=$?" >> /tmp/zz/guard.$1.log
git checkout -q -- $F
git status --short
