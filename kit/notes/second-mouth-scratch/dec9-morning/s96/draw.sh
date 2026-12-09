#!/bin/bash
# SCRATCH draw.sh <tree commit>: the stills for sheet s96 (B5300 (4)(c)): the line's tip 4e2fcf666 as it stands against the scratch tree (the tip + Donnie's head pair of 708fd2123 + the fit as files),
# film and rough, at m446's own frames (sheet s92's: the laugh's peak close and from the seat, the hold close, one spoken frame close; the row twice at the hold from the seat).
# Each kind is drawn in ITS OWN checkout with the checkout's own head file (no --head). One still at a time, each under 300 s, the whole under the caller's wall cap of 1,200 s; wtJ is put back.
TIP=4e2fcf6663e0f87a4421a730f3e42c16102d1e15; C=$1; D=/tmp/s96; L=$D/draw.log; rm -f $D/drawn.done; rm -f $D/st/*
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/drawn.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
at(){ cd /tmp/wtJ; pkill -f "vite --port 464" 2>/dev/null; git checkout -q -- . ; git checkout -q --detach $1 || { echo NOCHECKOUT > $D/drawn.done; exit 1; }
  git -C /home/user/workspace/vr-poker archive $1 pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
  echo "tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
S(){ # $1 kind, $2 tier, $3 face, $4 shapes, $5 fov, $6 name
  timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier $2 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $5 --drawer gl --port 4641 --out $D/st/$1_$2_$6.png --face $3 --shapes "$4" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> $L
  echo "$1 $2 $6 exit ${PIPESTATUS[0]} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; [ -s $D/st/$1_$2_$6.png ] || { echo "STALL or no still: $1 $2 $6" >> $L; pkill -f "vite --port 464" 2>/dev/null; back; echo "STOPPED at $1 $2 $6 $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.done; exit 1; }; }
LA="$(cat /tmp/hd/shapes.json)"; HO="$(cat /tmp/hd/shapes.hold.json)"; SP="$(cat /tmp/hd/shapes.spoken.json)"
eight(){ for TI in film rough; do S $1 $TI laughPeakA62f "$LA" 26.3 laugh_seat26.3; S $1 $TI laughPeakA62f "$LA" 70 laugh_seat70; S $1 $TI laughHold_k60 "$HO" 26.3 hold_seat26.3; S $1 $TI A6.79frame171 "$SP" 26.3 spoken_seat26.3; done; }
at $TIP; S twa film laughHold_k60 "$HO" 70 hold_seat70; eight tip; S twb film laughHold_k60 "$HO" 70 hold_seat70
at $C; eight tree
pkill -f "vite --port 464" 2>/dev/null; back
echo "ALL stills $(ls $D/st/*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.done
