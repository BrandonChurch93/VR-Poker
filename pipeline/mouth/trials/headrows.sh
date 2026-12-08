#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# headrows.sh: Sal's head's rows (tests/head.sal-*.test.ts) run in /tmp/wt231 on the tree laid there, one vitest call, json beside.
cd /tmp/wt231 || exit 1
node node_modules/vitest/vitest.mjs run $(ls tests/head.sal-*.test.ts) --reporter=default --reporter=json --outputFile=/tmp/mi/headrows.json > /tmp/mi/headrows.log 2>&1; echo $? > /tmp/mi/headrows.done
