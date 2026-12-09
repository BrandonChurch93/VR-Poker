#!/bin/bash
# draw3.sh <tier> <file.glb> <out folder>   ONE draw: lip_crest_lit.json's still (the laugh, C6.21, its own camera of 13.3 degrees), 1280 x 720; refuses if a browser or a node run stands
tier=$1; file=$2; out=$3
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; mkdir -p /tmp/vh/w "$out"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}'); head $(git -C /home/user/workspace/VR-Poker hash-object "$file" | cut -c1-8)"
t0=$(date +%s); cd /tmp/vh/game
node pipeline/mouth/proofb29.mjs --man Vince --tiers $tier --views cam --faces laugh --line C6.21 --head "$file" --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,13.3 --out "$out" > /tmp/vh/w/draw.log 2>&1; ec=$?
echo "exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN /tmp/vh/w/draw.log | grep . | tail -6 | cut -c1-200
ls -l "$out" | awk 'NR>1{print $5,$9}'
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}')"
