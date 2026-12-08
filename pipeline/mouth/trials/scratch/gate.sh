#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20
echo "tree $(git rev-parse HEAD) + rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-16) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-16)"
date +%T
npx tsc --noEmit; echo "tsc exit $?"
date +%T
npx vitest run tests/faces.*.test.ts tests/talk.mouth-drawn.test.ts tests/scene.donnie.*.test.ts --reporter=default --reporter=json --outputFile=/tmp/mi/gate.json 2>&1 | tail -60
echo "vitest exit ${PIPESTATUS[0]}"
date +%T
echo done > /tmp/mi/gate.done
