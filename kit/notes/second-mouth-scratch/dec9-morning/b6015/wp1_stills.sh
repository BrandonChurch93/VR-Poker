#!/bin/bash
# SCRATCH wp1_stills.sh (B6015 (1), bar E): the five stills of the sheet frames for the base wr2 (/tmp/l18/wr2.rough.glb, 89529eaa) and the make wp1 (wp1.rough.glb), and one base still a second time (twb), on bcbbbe7ce, into /tmp/l27/str. One still at a time, each under 300 s; wtJ is put back.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/l27; L=$D/drawr.log; rm -f $D/drawnr.done; rm -f $D/str/*
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 3000 ] || { echo STOPPED > $D/drawnr.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; pkill -f "vite --port 467" 2>/dev/null; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/drawnr.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
S(){ # $1 kind, $2 face, $3 shapes, $4 fov, $5 name
  G=$D/$1.rough.glb; case $1 in base|twb) G=/tmp/l18/wr2.rough.glb;; esac
  timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier rough --head $G --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $4 --drawer gl --port 4671 --out $D/str/$1_rough_$5.png --face $2 --shapes "$3" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> $L
  echo "$1 rough $5 exit ${PIPESTATUS[0]} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; [ -s $D/str/$1_rough_$5.png ] || { echo "STALL or no still: $1 $5" >> $L; pkill -f "vite --port 467" 2>/dev/null; back; echo "STOPPED at $1 $5 $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawnr.done; exit 1; }; }
LA="$(cat /tmp/hd/shapes.json)"; HO="$(cat /tmp/hd/shapes.hold.json)"; SP="$(cat /tmp/hd/shapes.spoken.json)"
five(){ S $1 laughPeakA62f "$LA" 26.3 laugh_seat26.3; S $1 laughPeakA62f "$LA" 70 laugh_seat70; S $1 laughHold_k60 "$HO" 26.3 hold_seat26.3; S $1 laughHold_k60 "$HO" 70 hold_seat70; S $1 A6.79frame171 "$SP" 26.3 spoken_seat26.3; }
five base; five wp1; S twb laughHold_k60 "$HO" 26.3 hold_seat26.3
pkill -f "vite --port 467" 2>/dev/null; back
echo "ALL stills $(ls $D/str/*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawnr.done
