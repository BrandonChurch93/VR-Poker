#!/bin/bash
# SCRATCH draw111.sh <film glb> (B5736): mn1's three stills, once each: the laugh's peak close (26.3), the laugh's peak from the seat (70), one spoken frame close (26.3);
# bcbbbe7ce's page, the head file laid by --head. One still at a time, each under 300 s; on a stall or no still it stops and wtJ is put back. Out: /tmp/s111/st/mn1_film_*.png.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/s111; L=$D/draw.log; G=$1; rm -f $D/drawn.done; rm -f $D/st/*
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F head $(sha256sum $G | cut -c1-8) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/drawn.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; pkill -f "vite --port 467" 2>/dev/null; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/drawn.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
S(){ # $1 face, $2 shapes, $3 fov, $4 name
  timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier film --head $G --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $3 --drawer gl --port 4671 --out $D/st/mn1_film_$4.png --face $1 --shapes "$2" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> $L
  echo "mn1 film $4 exit ${PIPESTATUS[0]} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; [ -s $D/st/mn1_film_$4.png ] || { echo "STALL or no still: $4" >> $L; pkill -f "vite --port 467" 2>/dev/null; back; echo "STOPPED at $4 $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.done; exit 1; }; }
LA="$(cat /tmp/hd/shapes.json)"; SP="$(cat /tmp/hd/shapes.spoken.json)"
S laughPeakA62f "$LA" 26.3 laugh_seat26.3; S laughPeakA62f "$LA" 70 laugh_seat70; S A6.79frame171 "$SP" 26.3 spoken_seat26.3
pkill -f "vite --port 467" 2>/dev/null; back
echo "ALL stills $(ls $D/st/*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.done
