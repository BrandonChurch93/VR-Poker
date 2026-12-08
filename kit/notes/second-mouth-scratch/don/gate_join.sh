#!/bin/bash
# gate_join.sh <commit>: my gate on a commit of the join's line, in /tmp/wtJ: the hands' tools and my bytes row's file laid in (the row is
# in my own set and not in that tree, B2690 (4)), gate_donnie.sh, the bytes row, Sal's corner row; wtJ put back at 4afd7ee6e.
cd /tmp/wtJ; rm -f /tmp/don/gate.out /tmp/don/gate.bytes.log /tmp/don/gate.sal.log
git checkout -q --detach $1 || { echo "GATEDONE NOCHECKOUT" > /tmp/don/gate.out; exit 1; }
git -C /home/user/workspace/vr-poker archive $1 pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ
git -C /home/user/workspace/vr-poker show ca0c64e49:tests/pipeline.mouth.bytes.test.ts > tests/pipeline.mouth.bytes.test.ts
bash /tmp/don/gate_donnie.sh > /tmp/don/gate.out 2>&1
npx vitest run --project unit tests/pipeline.mouth.bytes.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > /tmp/don/gate.bytes.log
npx vitest run --project unit tests/scene.sal.mouth-corner.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > /tmp/don/gate.sal.log
rm -rf pipeline/mouth/__pycache__ tests/pipeline.mouth.bytes.test.ts; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; echo "GATEDONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/don/gate.out
