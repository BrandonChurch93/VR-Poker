#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# gate_vince.sh <name> <film glb> <rough glb> [notsc]: bar 7 for Vince's landing (B2434 (5)) on merge 31's tree (/tmp/wt26): the pair named is copied over the
# tree's public/assets/men/vince-head.{film,rough}.glb (Sal's pair is first put back to the tree's own), then tsc and the faces' tests with Vince's scene tests.
# Run once with the fitted pair and once with the unfitted pair of 85191cf93 as the control; gatecmp.py reads the two. Not the whole gate (B2194). Through slot.sh.
n=$1; cd /tmp/wt26 || exit 1
git checkout -q -- public/assets/men/sal-head.film.glb public/assets/men/sal-head.rough.glb
cp $2 public/assets/men/vince-head.film.glb; cp $3 public/assets/men/vince-head.rough.glb
echo "tree $(git rev-parse HEAD) + vince film blob $(git hash-object public/assets/men/vince-head.film.glb | cut -c1-8) rough blob $(git hash-object public/assets/men/vince-head.rough.glb | cut -c1-8)"
git status --short | grep -v "^D " | grep -v "^??"
date +%T
[ "$4" = notsc ] || { npx tsc --noEmit; echo "tsc exit $?"; }
date +%T
npx vitest run tests/faces.*.test.ts tests/talk.mouth-drawn.test.ts tests/scene.vince.*.test.ts --reporter=default --reporter=json --outputFile=/tmp/mi/gate_vince.$n.json 2>&1 | tail -80
echo "vitest exit ${PIPESTATUS[0]}"
date +%T
echo done > /tmp/mi/gate_vince.$n.done
