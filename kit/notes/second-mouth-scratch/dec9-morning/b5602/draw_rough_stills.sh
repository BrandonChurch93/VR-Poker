#!/bin/bash
# SCRATCH draw.sh: the stills for sheet s107 (B5594 (4)): rough alone, bcbbbe7ce's page with two head files laid under it by --head: the fit's own (base, 1b847a62) and the trial cr2 (e92ec9e1); the base rough is 695d329a,
# at sheet s96's frames (the laugh's peak close and at 70 degrees, the hold close and at 70 degrees, one spoken frame close) and the row twice (the base at the hold at 70 degrees, drawn twice apart).
# One still at a time, each under 300 s, the whole under a wall cap of 1,200 s (the caller's timeout); wtJ is put back.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/s107; L=$D/draw.log; rm -f $D/drawn.done; rm -f $D/st/*
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/drawn.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; pkill -f "vite --port 467" 2>/dev/null; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/drawn.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
S(){ # $1 kind, $2 face, $3 shapes, $4 fov, $5 name
  h=$1; case $1 in twa|twb) h=base;; esac
  timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier rough --head /tmp/s104/$h.rough.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $4 --drawer gl --port 4671 --out $D/st/$1_rough_$5.png --face $2 --shapes "$3" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> $L
  echo "$1 rough $5 exit ${PIPESTATUS[0]} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; [ -s $D/st/$1_rough_$5.png ] || { echo "STALL or no still: $1 $5" >> $L; pkill -f "vite --port 467" 2>/dev/null; back; echo "STOPPED at $1 $5 $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.done; exit 1; }; }
LA="$(cat /tmp/hd/shapes.json)"; HO="$(cat /tmp/hd/shapes.hold.json)"; SP="$(cat /tmp/hd/shapes.spoken.json)"
five(){ S $1 laughPeakA62f "$LA" 26.3 laugh_seat26.3; S $1 laughPeakA62f "$LA" 70 laugh_seat70; S $1 laughHold_k60 "$HO" 26.3 hold_seat26.3; S $1 laughHold_k60 "$HO" 70 hold_seat70; S $1 A6.79frame171 "$SP" 26.3 spoken_seat26.3; }
S twa laughHold_k60 "$HO" 70 hold_seat70x; five base; five cr2; S twb laughHold_k60 "$HO" 70 hold_seat70x
pkill -f "vite --port 467" 2>/dev/null; back
echo "ALL stills $(ls $D/st/*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.done
