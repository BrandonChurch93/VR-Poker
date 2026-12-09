#!/bin/bash
# draw2.sh <tier> <head|serve> <file.glb> <w> <h> <views> <faces> <out folder> [extra words]   ONE draw; refuses if a browser or a node run stands
tier=$1; how=$2; file=$3; w=$4; h=$5; views=$6; faces=$7; out=$8; shift 8
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; pgrep -af 'chrome|vitest|vite|tsc|gate5' | cut -c1-120 | head -3; exit 9; fi
rm -rf /tmp/vh/w /tmp/playwright* /tmp/.org.chromium* 2>/dev/null; mkdir -p /tmp/vh/w "$out"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}'); head $(git hash-object "$file" | cut -c1-8)"
t0=$(date +%s); cd /tmp/vh/game
node pipeline/mouth/proofb29.mjs --man Vince --tiers $tier --views $views --faces $faces --$how "$file" --preset hand.before-draw --w $w --h $h --cam 0.025355,1.210721,0.873585,-0.736934,1.219256,0.126761,13.3 --out "$out" "$@" > /tmp/vh/w/draw.log 2>&1; ec=$?
echo "exit $ec in $(( $(date +%s) - t0 )) s"; grep -v WARN /tmp/vh/w/draw.log | grep . | tail -6 | cut -c1-200
ls -l "$out" | awk 'NR>1{print $5,$9}'
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}')"
