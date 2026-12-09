#!/bin/bash
# gate_donnie.sh and the bytes row, in /tmp/wtJ as it is checked out; wtJ put back at 4afd7ee6e.
cd /tmp/wtJ; bash /tmp/don/gate_donnie.sh > /tmp/don/gate.out 2>&1
npx vitest run --project unit tests/pipeline.mouth.bytes.test.ts tests/pipeline.donnie.room.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > /tmp/don/gate.bytes.log
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; echo "GATEDONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/don/gate.out
