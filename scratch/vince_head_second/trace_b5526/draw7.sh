#!/bin/bash
# draw7.sh <file.glb> <out folder> [<query k=v,k=v>]   ONE draw of the trace of B5526 (2): film, the laugh close (C6.21, tick 60, its own camera of 13.3 degrees), 1280 x 720, through the drawer's copy
# proofb29q.mjs (one added word, --query). The copy is laid in the game's tree for the draw and taken out after. Refuses if a browser or a node run stands.
file=$1; out=$2; q=${3:-}
if pgrep -f 'chrome|vitest|vite|tsc|gate5|pick_hold' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5|pick_hold' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; mkdir -p /tmp/vh/w "$out"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}'); head $(git -C /home/user/workspace/VR-Poker hash-object "$file" | cut -c1-8); query '$q'"
t0=$(date +%s); cd /tmp/vh/game; cp /tmp/vh/trace/proofb29q.mjs pipeline/mouth/proofb29q.mjs
node pipeline/mouth/proofb29q.mjs --man Vince --tiers film --views cam --faces laugh --line C6.21 --head "$file" --preset hand.before-draw --w 1280 --h 720 --cam 0,1.25,0.898,-0.827,1.26,0,13.3 ${q:+--query "$q"} --out "$out" > /tmp/vh/w/draw.log 2>&1; ec=$?
rm -f pipeline/mouth/proofb29q.mjs
echo "exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN /tmp/vh/w/draw.log | grep . | tail -6 | cut -c1-200
ls -l "$out" | awk 'NR>1{print $5,$9}'; echo "tree: $(git status --porcelain | tr '\n' ' ')"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}')"
