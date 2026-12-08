#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt26
echo "tree $(git rev-parse HEAD) + sal film $(sha256sum public/assets/men/sal-head.film.glb | cut -c1-16) rough $(sha256sum public/assets/men/sal-head.rough.glb | cut -c1-16)"
git status --short | grep -v "^D " | grep -v "^??"
date +%T
npx tsc --noEmit; echo "tsc exit $?"
date +%T
npx vitest run tests/faces.*.test.ts tests/talk.mouth-drawn.test.ts tests/scene.sal.*.test.ts --reporter=default --reporter=json --outputFile=/tmp/mi/gate_sal.abe.json 2>&1 | tail -80
echo "vitest exit ${PIPESTATUS[0]}"
date +%T
echo done > /tmp/mi/gate_sal.abe.done
