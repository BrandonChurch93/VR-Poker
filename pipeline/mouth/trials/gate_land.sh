#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# gate_land.sh <label>: bar 7 on the clone as it stands (the fitted pair in public/assets/men): tsc, then the faces' tests, the mouth-drawn test and Sal's scene tests.
cd /home/user/workspace/VR-Poker
echo "tree $(git rev-parse HEAD) + sal film blob $(git hash-object public/assets/men/sal-head.film.glb | cut -c1-8) rough blob $(git hash-object public/assets/men/sal-head.rough.glb | cut -c1-8)"
date +%T
npx tsc --noEmit; echo "tsc exit $?"
date +%T
npx vitest run tests/faces.*.test.ts tests/talk.mouth-drawn.test.ts tests/scene.sal.*.test.ts --reporter=default --reporter=json --outputFile=/tmp/mi/gate_land.$1.json 2>&1 | tail -80
echo "vitest exit ${PIPESTATUS[0]}"
date +%T
echo done > /tmp/mi/gate_land.$1.done
