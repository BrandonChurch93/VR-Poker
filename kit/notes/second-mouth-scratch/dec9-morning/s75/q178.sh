#!/bin/bash
# SCRATCH q178.sh <merge>: w2's gaps at the ends of the upper teeth (B5088): the laugh's peak from the seat at 26.3, rough, the pair's 695d329a (/tmp/pit/w4.rough.glb) and the joined 6d6ee6fb
# (/tmp/pit/line.rough.glb) drawn again beside it, as q166 drew s87's stills. Two stills, no row, no bar.
C=$1; rm -f /tmp/s75/q178.done; : > /tmp/s75/q178.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q178.prog; }
F=$(df -m /tmp | awk 'NR==2{print $4}'); M=$(free -m | awk 'NR==2{print $7}'); P "start disk $F memory $M"; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q178.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q178.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s88/draw.log
L=$(cat /tmp/hd/shapes.json)
S(){ timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier $3 --head $4 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $7 --drawer gl --port 4641 --out $1/st/$2_$3_$8.png --face $5 --shapes "$6" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> /tmp/s88/draw.log
  echo "$2 $3 $8 $(sha256sum $4 | cut -c1-8) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s88/draw.log; }
S /tmp/s88 w4 rough /tmp/pit/w4.rough.glb laughPeakA62f "$L" 26.3 laugh_seat26.3
S /tmp/s88 line rough /tmp/pit/line.rough.glb laughPeakA62f "$L" 26.3 laugh_seat26.3
pkill -f "vite --port 464" 2>/dev/null
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stills $(ls /tmp/s88/st/*.png | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q178.done
