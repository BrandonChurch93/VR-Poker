#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitrows.sh <name>: on the tree laid in /tmp/wt231, one after the other: B446's line (b446.sh), Sal's head's rows (headrows.sh), then Sal's scene files, the two
# laugh files and the bytes row in the project `unit` (no browser file). Results: /tmp/mi/b446.<name>.out, headrows.<name>.json, rows.<name>.json; ends with
# /tmp/mi/fitrows.<name>.done.
n=$1; cd /tmp/wt231 || exit 1
bash /tmp/mi/b446.sh > /tmp/mi/b446.$n.out 2>&1
bash /tmp/mi/headrows.sh; mv /tmp/mi/headrows.json /tmp/mi/headrows.$n.json
F="$(ls tests/scene.sal.*.test.ts | grep -v '\.browser\.test\.ts') tests/faces.laugh-shapes.test.ts tests/faces.laugh-squeeze.test.ts tests/pipeline.mouth.bytes.test.ts"
node node_modules/vitest/vitest.mjs run --project unit $F --reporter=default --reporter=json --outputFile=/tmp/mi/rows.$n.json > /tmp/mi/rows.$n.log 2>&1; echo "rows exit $?" > /tmp/mi/rows.$n.out
echo d > /tmp/mi/fitrows.$n.done
