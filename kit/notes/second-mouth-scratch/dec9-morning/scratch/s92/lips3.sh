#!/bin/bash
# SCRATCH lips3.sh: as lips.sh, but both files the tree's own tool changes are left as it writes them (lips.measured.json and holds.measured.json, one line each); the holds' rows and --check after. Nothing committed; wtJ put back.
C=0bf71b8cf2bc0a7416bb40093795457f7409fdd3; D=/tmp/s92; L=$D/lips3.log; rm -f $D/lips3.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/lips3.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/lips3.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12); differs: $(git status --short | tr '\n' ' ')" >> $L
timeout 900 npx tsx src/scenes/men/holds.tool.ts > $D/tool3.run.out 2>&1; echo "tool run: exit $? $(T)" >> $L
echo "changed by the tool: $(git status --short | tr '\n' ' '); $(git diff --shortstat)" >> $L; git diff > $D/tool3.diff.txt; cp src/scenes/men/holds.measured.json $D/holds.measured.fs1e.tip.json; cp src/scenes/men/lips.measured.json $D/lips.measured.fs1e.tip.json
timeout 600 npx vitest run --project unit tests/scene.men.holds.test.ts --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/holds.both3.log; echo "holds rows, both files as the tool writes them: vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/holds.both3.log) $(rg -m1 'Duration' $D/holds.both3.log | cut -c1-30) $(T)" >> $L
timeout 900 npx tsx src/scenes/men/holds.tool.ts --check > $D/tool3.check.out 2>&1; echo "tool --check after: exit $? $(T)" >> $L
back; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(T)" > $D/lips3.done
