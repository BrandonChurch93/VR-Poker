#!/bin/bash
# SCRATCH fore6.sh (B5458 (2), the forecast, no build): as draw6.sh, with mk2.py: each cell drawn twice by the same cell(), as the file stands and with the six copies laid onto their skin points in memory. On the scratch read tree bcbbbe7ce (film 1b847a62) a scratch test file (untracked, taken out after) made by mk.py from the tree's own
# tests/scene.donnie.mouth-rim.test.ts: its cell() (the game's own joinDonnie and drawAt, the file's own point-by-point picture of the parts) at rest, at the smile, at the laugh's peak and at the widest speech,
# close (1600 x 900 at 26.3 degrees from the seat's eye) and from the seat (70 degrees). Wall cap 1,200 s (timeout 900 on the run). Nothing committed in wtJ; wtJ put back.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/s102; L=$D/fore6.log; rm -f $D/fore6.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/fore6.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/fore6.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/fore6.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
/usr/local/bin/python3 $D/mk2.py || { echo "MK FAILED" >> $L; }
echo "tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $L
timeout 900 npx vitest run --project unit tests/zz.corner6.scratch.test.ts --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/fore6.out
echo "vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/fore6.out) $(T)" >> $L
rm -f tests/zz.corner6.scratch.test.ts; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short=9 HEAD) $(T)" > $D/fore6.done
