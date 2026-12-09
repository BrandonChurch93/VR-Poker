#!/bin/bash
# SCRATCH lips.sh: B5228 (3). On the scratch merge ae43089c9 (fs1e's film head in the tree) in /tmp/wtJ: the holds' rows before; the tree's own tool
# (src/scenes/men/holds.tool.ts, npm run men:holds) --check, then run; what it changed; everything but src/scenes/men/lips.measured.json put back; the holds' rows after.
# Nothing is committed. The file made again is kept in /tmp/s92; wtJ is put back.
C=ae43089c908f0abfc8c7b6eaeb6b00bb26ac2bff; D=/tmp/s92; L=$D/lips.log; rm -f $D/lips.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/lips.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/lips.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12); differs: $(git status --short | tr '\n' ' ')" >> $L
cp src/scenes/men/lips.measured.json $D/lips.measured.before.json
V(){ timeout 600 npx vitest run --project unit tests/scene.men.holds.test.ts --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/holds.$1.log; echo "holds rows $1: vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/holds.$1.log) $(rg -m1 'Duration' $D/holds.$1.log | cut -c1-30) $(T)" >> $L; }
V before
timeout 900 npx tsx src/scenes/men/holds.tool.ts --check > $D/tool.check.before.out 2>&1; echo "tool --check before: exit $? $(T)" >> $L
timeout 900 npx tsx src/scenes/men/holds.tool.ts > $D/tool.run.out 2>&1; echo "tool run: exit $? $(T)" >> $L
echo "changed by the tool: $(git status --short | tr '\n' ' ')" >> $L; git diff --stat > $D/tool.diffstat.txt; git diff > $D/tool.diff.txt
for f in $(git status --short | awk '{print $2}'); do [ "$f" = src/scenes/men/lips.measured.json ] || { [ -e "$(git ls-files $f)" ] && git checkout -q -- $f || echo "left as it lies (not in the tree): $f" >> $L; }; done
echo "after putting back all but lips.measured.json: $(git status --short | tr '\n' ' ')" >> $L
cp src/scenes/men/lips.measured.json $D/lips.measured.fs1e.json
V after
timeout 900 npx tsx src/scenes/men/holds.tool.ts --check > $D/tool.check.after.out 2>&1; echo "tool --check after: exit $? $(T)" >> $L
back; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(T)" > $D/lips.done
