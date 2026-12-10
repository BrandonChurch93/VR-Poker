#!/bin/bash
# SCRATCH wf2_stills.sh <tier> (B5970 (4), bar (e)): the five stills of the sheet frames for the base rough (ctl.rough.glb 695d329a) and the trial wr1 (wr1.rough.glb), and one base still a second time (twb), on bcbbbe7ce, into /tmp/l11/str. One still at a time, each under 300 s; wtJ is put back.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; T=$1; D=/tmp/l13; L=$D/draw.$T.log; rm -f $D/drawn.$T.done; rm -f $D/str/*_${T}_*
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 3000 ] || { echo STOPPED > $D/drawn.$T.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; pkill -f "vite --port 467" 2>/dev/null; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/drawn.$T.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
S(){ # $1 kind, $2 face, $3 shapes, $4 fov, $5 name
  h=/tmp/l11/wf2.$T.glb; case $1 in base|twb) h=/tmp/s113/base.$T.glb;; esac
  timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier $T --head $h --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $4 --drawer gl --port 4671 --out $D/str/$1_${T}_$5.png --face $2 --shapes "$3" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> $L
  echo "$1 $T $5 exit ${PIPESTATUS[0]} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; [ -s $D/str/$1_${T}_$5.png ] || { echo "STALL or no still: $1 $5" >> $L; pkill -f "vite --port 467" 2>/dev/null; back; echo "STOPPED at $1 $5 $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.$T.done; exit 1; }; }
LA="$(cat /tmp/hd/shapes.json)"; HO="$(cat /tmp/hd/shapes.hold.json)"; SP="$(cat /tmp/hd/shapes.spoken.json)"
five(){ S $1 laughPeakA62f "$LA" 26.3 laugh_seat26.3; S $1 laughPeakA62f "$LA" 70 laugh_seat70; S $1 laughHold_k60 "$HO" 26.3 hold_seat26.3; S $1 laughHold_k60 "$HO" 70 hold_seat70; S $1 A6.79frame171 "$SP" 26.3 spoken_seat26.3; }
five base; five wf2; S twb laughHold_k60 "$HO" 26.3 hold_seat26.3
pkill -f "vite --port 467" 2>/dev/null; back
echo "ALL stills $(ls $D/str/*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/drawn.$T.done
