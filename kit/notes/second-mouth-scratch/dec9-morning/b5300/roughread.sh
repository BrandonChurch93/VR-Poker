#!/bin/bash
# SCRATCH roughread.sh: the scratch tree bcbbbe7ce's own file tests/scene.donnie.mouth-inside with ONE file laid over as scratch, the line's rough file 6d6ee6fb: what my rough row of the 16 columns reads on the line's rough. Nothing committed; wtJ put back.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/s95; L=$D/roughread.log; rm -f $D/roughread.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/roughread.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/roughread.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/pit/line.rough.glb public/assets/men/donnie-head.rough.glb
echo "tree $(git rev-parse HEAD) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $L
timeout 600 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts -t "rough" --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/roughread.out
echo "vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/roughread.out) $(rg -m1 'Duration' $D/roughread.out | cut -c1-30) $(T)" >> $L
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(T)" > $D/roughread.done
