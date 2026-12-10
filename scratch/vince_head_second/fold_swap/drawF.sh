#!/bin/bash
# drawF.sh (drawS.sh with the drawer proofb29f.mjs, which also prints the four points' px) <tier> <file.glb> <out folder>   ONE page run for the toothpick's sheet: six stills one after another (close and seat x rest, laugh C6.21 tick 60, C6.07 said from tick 1,200 at tick 1,214), 1280 x 720
tier=$1; file=$2; out=$3
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; mkdir -p /tmp/vh/w "$out"; rm -f "$out"/*
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}'); head $(git -C /home/user/workspace/VR-Poker hash-object "$file" | cut -c1-8)"
t0=$(date +%s); cd /tmp/vh/game; cp /tmp/vh/foldswap/proofb29f.mjs pipeline/mouth/proofb29f.mjs
node pipeline/mouth/proofb29f.mjs --man Vince --tiers $tier --cams 'close=0,1.25,0.898,-0.827,1.26,0,13.3;seat=0,1.25,0.898,-0.859,1.23,0,70' --views close,seat --faces rest,laugh,speak --line C6.21 --speak C6.07 --speakTick 14 --head "$file" --preset hand.before-draw --w 1280 --h 720 --out "$out" > /tmp/vh/w/draw.log 2>&1; ec=$?
rm -f pipeline/mouth/proofb29f.mjs
echo "exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN /tmp/vh/w/draw.log | grep . | tail -8 | cut -c1-200
ls -l "$out" | awk 'NR>1{print $5,$9}'; git -C /tmp/vh/game status --short | head -5
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}')"
