#!/bin/bash
# rows.sh: Sal's file-read rows (project unit: no browser file) on the fit branch's c48b27190, in the fit's own sparse tree /tmp/wtsr1. No test file is touched.
cd /tmp/wtsr1; rm -f /tmp/salB/onefit/rows.done; S=$(date +%s)
node node_modules/vitest/vitest.mjs run --project unit tests/head.sal- tests/scene.sal.lip-rim tests/scene.sal.lip-seam-parity tests/scene.sal.rough- tests/scene.sal.mouth-drawn --reporter=default --reporter=json --outputFile=/tmp/salB/onefit/rows.json > /tmp/salB/onefit/rows.log 2>&1
echo "exit $? wall $(( $(date +%s) - S )) s $(date +%T)" > /tmp/salB/onefit/rows.out
echo done > /tmp/salB/onefit/rows.done
