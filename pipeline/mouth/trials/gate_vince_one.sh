#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# gate_vince_one.sh <name> <film glb> <rough glb>: Vince's head's own test file alone on merge 31's tree (/tmp/wt26) with the pair named copied in, the
# whole output kept (the lines the tests print: points through the flesh by face, the lower lip's fold, the tangents). The tree's pair is put back after.
n=$1; cd /tmp/wt26 || exit 1
cp $2 public/assets/men/vince-head.film.glb; cp $3 public/assets/men/vince-head.rough.glb
echo "tree $(git rev-parse HEAD) + vince film blob $(git hash-object public/assets/men/vince-head.film.glb | cut -c1-8) rough blob $(git hash-object public/assets/men/vince-head.rough.glb | cut -c1-8)"
npx vitest run tests/faces.head.vince.test.ts --reporter=verbose > /tmp/mi/gate_vince_one.$n.log 2>&1; echo "vitest exit $?"
git checkout -q -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
echo done > /tmp/mi/gate_vince_one.$n.done
