#!/bin/bash
# SCRATCH b6.sh <film glb> (B5768, bar B6): tests/scene.donnie.* in the unit project in /tmp/wtJ at the merge 5647fb28 with the film head file named laid over
# public/assets/men/donnie-head.film.glb for this run alone (put back by git checkout); json kept as /tmp/s113/b6.json. No file of the browser list. One run at a time.
C=5647fb2842db1a2daf1a834cb3edab5a588c26a6; D=/tmp/s113; G=$1; rm -f $D/b6.done $D/b6.json $D/b6.log; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $D/b6.log; [ $M -ge 1500 ] && [ $F -ge 3000 ] || { echo "STOPPED under a floor" > $D/b6.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/b6.done; exit 1; }
cd /tmp/wtJ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/b6.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp "$G" public/assets/men/donnie-head.film.glb
echo "tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) differs: $(git status --short | grep -v '^??' | tr '\n' ' ') $(T)" >> $D/b6.log
timeout 1200 npx vitest run --project unit tests/scene.donnie.*.test.ts --reporter=verbose --reporter=json --outputFile=$D/b6.json 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' >> $D/b6.log
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(T) disk $(df -m /tmp | awk 'NR==2{print $4}')" > $D/b6.done
