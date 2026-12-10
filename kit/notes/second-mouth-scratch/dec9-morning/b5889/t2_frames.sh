#!/bin/bash
# SCRATCH t2_frames.sh (B5889 (3), no bar): the frame time by the page's own measure, on the tree $1, rough tier: before (the pair as it stands on bfa3d3fa) and after (the one-draw pair), then both once more
# in the same order, so that the spread between two runs of the same file is printed beside the step between the two files. One run at a time; wall cap 1,200 s; on a stall one print, then stop.
C=$1; D=/tmp/t2d; O=$D/fr; L=$D/fr.log; rm -rf $O $D/fr.done; mkdir -p $O
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start tree $C memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 3000 ] || { echo "STOPPED under a floor" > $D/fr.done; exit 1; }
back(){ cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; pkill -f "vite --port 467" 2>/dev/null; git checkout -q -- . ; GIT_NO_LAZY_FETCH=1 timeout 200 git checkout -q --detach $C 2>>$L || { back; echo "NO CHECKOUT" > $D/fr.done; exit 1; }
echo "tree $(git rev-parse HEAD) stray $(git status --short | wc -l)" >> $L; T0=$(date +%s)
for n in before1:two after1:one before2:two after2:one; do
  k=${n%%:*}; p=${n#*:}
  [ $(( $(date +%s) - T0 )) -lt 1200 ] || { echo "WALL CAP before $k" >> $L; break; }
  timeout 560 xvfb-run -a node $D/t2_frames.mjs --root /tmp/wtJ --head $D/pair/$p.rough.glb --tier rough --port 4671 --out $O/$k.json 2>&1 < /dev/null | tail -1 | cut -c1-300 >> $L
  echo "$k ($p.rough.glb $(sha256sum $D/pair/$p.rough.glb | cut -c1-8)) exit ${PIPESTATUS[0]} $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
  [ -s $O/$k.json ] || { echo "STALL or no record: $k; memory $(free -m | awk 'NR==2{print $7}'); $(ps -eo pid,etime,pcpu,rss,cmd | rg 'vite|chrom' | head -3 | cut -c1-120 | tr '\n' '|')" >> $L; pkill -f "vite --port 467" 2>/dev/null; pkill -f ms-playwright/chromium 2>/dev/null; break; }
done
pkill -f "vite --port 467" 2>/dev/null; back
echo "end records $(ls $O/*.json 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short=9 HEAD) memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/fr.done
