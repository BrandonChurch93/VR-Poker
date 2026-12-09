#!/bin/bash
# SCRATCH read.sh <commit> (B5300 (4)(b)): on the scratch tree: (1) the mouth rows and the holds' rows in the unit project, (2) the holds' rows after the men's own tool (nothing kept), (3) the film page rows under cap.sh.
C=$1; D=/tmp/s95; P=$D/read.prog; rm -f $D/read.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $(T) memory $M disk $F commit $C" > $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/read.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/read.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "rows: tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $P
timeout 900 npx vitest run --project unit tests/scene.donnie.mouth-*.test.ts tests/scene.men.holds.test.ts --reporter=default --reporter=json --outputFile.json=$D/read.rows.json 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/read.rows.out
echo "rows: vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/read.rows.out) $(rg -m1 'Duration' $D/read.rows.out | cut -c1-30) $(T)" >> $P
back
bash $D/lips3.sh $C; echo "lips $(tail -n +2 $D/lips3.log | tr '\n' '|') $(cat $D/lips3.done)" >> $P
ENVV="X=1" bash /tmp/don/cap.sh $C $D/page_read.film.log tests/world.donnie.mouthpage -t "film"
echo "page $(sed 's/\x1b\[[0-9;]*m//g' $D/page_read.film.log | rg -m1 ' Tests ') | $(cat $D/page_read.film.log.capdone)" >> $P
echo "DONE wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(T)" > $D/read.done
