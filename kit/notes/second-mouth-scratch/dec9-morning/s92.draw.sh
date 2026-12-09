#!/bin/bash
# SCRATCH draw.sh: the stills for sheet s92 (fs1e against the pair, film alone), all in ONE checkout (d417d26cd), one at a time, each under 300 s; wtJ is put back.
C=d417d26cd32f1e5c6e56fb11e0e04d04e877abb8; D=/tmp/s92; L=$D/draw.log; rm -f $D/drawn.done; rm -f $D/st/*
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/drawn.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/drawn.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
S(){ timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier film --head $2 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $5 --drawer gl --port 4641 --out $D/st/$1_film_$6.png --face $3 --shapes "$4" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> $L
  echo "$1 film $6 $(sha256sum $2 | cut -c1-8) exit ${PIPESTATUS[0]} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; [ -s $D/st/$1_film_$6.png ] || { echo "STALL or no still: $1 $6" >> $L; pkill -f "vite --port 464" 2>/dev/null; back; echo "STOPPED at $1 $6 $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.done; exit 1; }; }
PA=/tmp/pit/fs1.film.glb; E=/tmp/pit/fs1e.film.glb; LA="$(cat /tmp/hd/shapes.json)"; HO="$(cat /tmp/hd/shapes.hold.json)"; SP="$(cat /tmp/hd/shapes.spoken.json)"
S pna $PA laughHold_k60 "$HO" 70 hold_seat70
S fs1 $PA laughPeakA62f "$LA" 26.3 laugh_seat26.3
S fs1e $E laughPeakA62f "$LA" 26.3 laugh_seat26.3
S fs1 $PA laughPeakA62f "$LA" 70 laugh_seat70
S fs1e $E laughPeakA62f "$LA" 70 laugh_seat70
S fs1 $PA laughHold_k60 "$HO" 26.3 hold_seat26.3
S fs1e $E laughHold_k60 "$HO" 26.3 hold_seat26.3
S fs1 $PA A6.79frame171 "$SP" 26.3 spoken_seat26.3
S fs1e $E A6.79frame171 "$SP" 26.3 spoken_seat26.3
S pnb $PA laughHold_k60 "$HO" 70 hold_seat70
pkill -f "vite --port 464" 2>/dev/null; back
echo "ALL stills $(ls $D/st/*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.done
