#!/bin/bash
# The men's draw timed apart from the engine's step over the first <ticks> ticks of a seeded night
# (B1393 (4), B1402 (3)). It walks the night as tests/join.oneglass.walk.ts walks it, on the tree that is
# checked out, and prints one line: WALKTIME ticks N total ms step ms draw ms read ms sips {...}.
# "draw" is the number the bar reads. It writes two scratch files under tests/ and removes them.
# usage, at the repo's root, nothing else running on the machine:
#   sh pipeline/look/bench/whole_game_join1/walktime.sh film 9 8000
#   sh pipeline/look/bench/whole_game_join1/walktime.sh rough 9 8000
tier=${1:-film}; seed=${2:-9}; cap=${3:-8000}
python3 - "$cap" <<'PY' || { echo "walktime: the walk's loop was not found in tests/join.oneglass.walk.ts"; exit 9; }
import sys
cap = sys.argv[1]
s = open('tests/join.oneglass.walk.ts').read()
a = 'for (let i = 0; i < 400000 && !world.game.over; i++) {\n    n.engine.step(1);\n    scene.draw(world, world.tick, seed);\n    const now = glassesDrawn(scene.root);'
assert s.count(a) == 1
b = ('let tStep = 0, tDraw = 0, tRead = 0; const T0 = performance.now();\n  for (let i = 0; i < ' + cap + ' && !world.game.over; i++) {\n'
     '    let t = performance.now();\n    n.engine.step(1);\n    tStep += performance.now() - t; t = performance.now();\n'
     '    scene.draw(world, world.tick, seed);\n    tDraw += performance.now() - t; t = performance.now();\n'
     '    const now = glassesDrawn(scene.root);\n    tRead += performance.now() - t;\n'
     '    if (i === ' + cap + ' - 1 || world.game.over) console.log(`WALKTIME ticks ${i + 1} total ${(performance.now() - T0).toFixed(0)} ms step ${tStep.toFixed(0)} draw ${tDraw.toFixed(0)} read ${tRead.toFixed(0)} sips ${JSON.stringify(out.sips)}`);')
open('tests/zz.walk.ts', 'w').write(s.replace(a, b))
PY
printf 'import { oneGlassNights } from "./zz.walk";\noneGlassNights(["%s"], [%s]);\n' "$tier" "$seed" > tests/zz.walktime.test.ts
npx vitest run --project unit tests/zz.walktime.test.ts > /tmp/walktime_run.log 2>&1
echo "$(git rev-parse --short=8 HEAD) $tier seed $seed: $(sed 's/\x1b\[[0-9;]*m//g' /tmp/walktime_run.log | grep -E 'WALKTIME' | tail -1 | cut -c1-200)"
rm -f tests/zz.walk.ts tests/zz.walktime.test.ts
