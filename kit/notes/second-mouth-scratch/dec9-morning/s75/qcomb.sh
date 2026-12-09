#!/bin/bash
# SCRATCH qcomb.sh <merge> <name>: the comb's trial (bars in /tmp/s75/<name>.bars.txt, written before the build): on <merge> with the pair's film and the trial's rough
# /tmp/pit/<name>.rough.glb: (1) the four scene files, unit project, heads laid over Donnie's in /tmp/wtJ; (2) the page's rough rows by the page's own knob; (3) two stills at 26.3 (laugh, hold).
# One at a time, nothing beside, each under a wall cap of 1,200 s (B4804); a stall stops the lot. wtJ is put back.
C=$1; N=$2; D=/tmp/s75/qcomb.$N; rm -f $D.done; : > $D.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D.prog; }
G(){ M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "$1 start memory $M disk $F"; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { P STOPPED; echo STOPPED > $D.done; exit 1; }; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
RG=/tmp/pit/$N.rough.glb; P "heads rough $(sha256sum $RG | cut -c1-8) film $(sha256sum /tmp/pit/fs1.film.glb | cut -c1-8)"
# (1)
G scene; L=/tmp/g1/scene_$N.log; rm -f $L
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/pit/fs1.film.glb public/assets/men/donnie-head.film.glb; cp $RG public/assets/men/donnie-head.rough.glb
echo "tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12); differs: $(git status --short | tr '\n' ' ')" > $L
timeout 1200 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/scene.donnie.mouth-speech.test.ts --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' >> $L
P "scene: vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $L)"; back
# (2)
G page; ENVV="DONNIE_MOUTHPAGE_ROUGH=$RG" bash /tmp/don/cap.sh $C /tmp/g1/page_$N.rough.log tests/world.donnie.mouthpage -t "rough"
P "page: $(rg -m1 ' Tests ' /tmp/g1/page_$N.rough.log) $(cat /tmp/g1/page_$N.rough.log.capdone)"
[ -e /tmp/g1/page_$N.rough.log.stall ] && { P "STALL, stopped (B4804)"; echo "STALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done; exit 1; }
# (3)
G stills; mkdir -p /tmp/s89/st; cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s89/draw.$N.log
S(){ timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier $3 --head $4 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $7 --drawer gl --port 4641 --out $1/st/$2_$3_$8.png --face $5 --shapes "$6" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> /tmp/s89/draw.$N.log
  echo "$2 $3 $8 $(sha256sum $4 | cut -c1-8) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s89/draw.$N.log; }
S /tmp/s89 $N rough $RG laughPeakA62f "$(cat /tmp/hd/shapes.json)" 26.3 laugh_seat26.3
S /tmp/s89 $N rough $RG laughHold_k60 "$(cat /tmp/hd/shapes.hold.json)" 26.3 hold_seat26.3
pkill -f "vite --port 464" 2>/dev/null; back
echo "ALL stills $(ls /tmp/s89/st/${N}_*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
