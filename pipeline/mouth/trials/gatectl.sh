#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# gatectl.sh <name> <dir of the unfitted pair> <files...>: the control of gateinhand.sh for the files that failed on the fitted pair: the same tree in /tmp/wt231
# with the head's own unfitted pair put in for the run, Sal's head's rows first, then the named files (project unit; no browser file); the tip's fitted pair is
# put back after and checked by blob. No test file is touched.
n=$1; D=$2; shift 2; C=$(cat /tmp/mi/inhand.commit); W=/home/user/workspace/VR-Poker; cd /tmp/wt231 || exit 1
for t in film rough; do cp $D/sal-head.$t.glb public/assets/men/sal-head.$t.glb; done
echo "control on $C: film blob $(git hash-object public/assets/men/sal-head.film.glb | cut -c1-8) rough blob $(git hash-object public/assets/men/sal-head.rough.glb | cut -c1-8)"
node node_modules/vitest/vitest.mjs run $(ls tests/head.sal-*.test.ts) --reporter=default --reporter=json --outputFile=/tmp/mi/gatectl.$n.head.json > /tmp/mi/gatectl.$n.head.log 2>&1; echo "head rows exit $?"
node node_modules/vitest/vitest.mjs run --project unit "$@" --reporter=default --reporter=json --outputFile=/tmp/mi/gatectl.$n.json > /tmp/mi/gatectl.$n.log 2>&1; echo "files exit $?"
for t in film rough; do git -C $W cat-file blob $C:public/assets/men/sal-head.$t.glb > public/assets/men/sal-head.$t.glb; echo "put back $t blob $(git hash-object public/assets/men/sal-head.$t.glb | cut -c1-8) (the tip's $(git -C $W rev-parse $C:public/assets/men/sal-head.$t.glb | cut -c1-8))"; done
