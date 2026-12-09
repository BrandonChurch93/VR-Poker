#!/bin/bash
# SCRATCH qpose.sh <merge> <name> <head.glb> <tier> <face> <shapes.json>: ONE still at the seat's 26.3 degrees with the posed points beside it
# (/tmp/s90/<name>.png, /tmp/s90/<name>.pose.json) by /tmp/hd/ring_still_pose.mjs, under a wall cap of 300 s. A print, no bar. wtJ is put back.
C=$1; N=$2; HG=$3; TIER=$4; FACE=$5; SH=$6; D=/tmp/s90; mkdir -p $D; rm -f $D/$N.done $D/$N.png $D/$N.pose.json
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') memory $M disk $F head $(sha256sum $HG | cut -c1-8)" > $D/$N.log
[ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/$N.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/$N.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) differs: $(git status --short | tr '\n' ' ')" >> $D/$N.log
timeout 300 xvfb-run -a node /tmp/hd/ring_still_pose.mjs --root /tmp/wtJ --tier $TIER --head $HG --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4641 --out $D/$N.png --pose $D/$N.pose.json --face $FACE --shapes "$(cat $SH)" 2>&1 < /dev/null | tail -2 | cut -c1-200 >> $D/$N.log
echo "exit ${PIPESTATUS[0]}" >> $D/$N.log
pkill -f "vite --port 464" 2>/dev/null; back
echo "ALL png $(sha256sum $D/$N.png 2>/dev/null | cut -c1-8) pose $(wc -c < $D/$N.pose.json 2>/dev/null) bytes; wtJ $(git -C /tmp/wtJ rev-parse --short HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/$N.done
