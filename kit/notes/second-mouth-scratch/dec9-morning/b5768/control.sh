#!/bin/bash
# SCRATCH control.sh (B5853 (3)): the ONE control draw, as worded in pr1.control.txt. Three stills on bcbbbe7ce into /tmp/s113/ctl; wtJ is put back.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/s113; L=$D/control.log; rm -f $D/control.done; mkdir -p $D/ctl; rm -f $D/ctl/*
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L; [ $M -ge 1500 ] && [ $F -ge 3000 ] || { echo STOPPED > $D/control.done; exit 1; }
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; pkill -f "vite --port 467" 2>/dev/null; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/control.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
echo "tree $(git rev-parse HEAD) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
HO="$(cat /tmp/hd/shapes.hold.json)"; T0=$(date +%s)
S(){ # $1 head file, $2 out name
  [ $(( $(date +%s) - T0 )) -lt 900 ] || { echo "WALL CAP before $2" >> $L; pkill -f "vite --port 467" 2>/dev/null; back; echo "STOPPED at $2 (wall cap) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/control.done; exit 1; }
  timeout 300 xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier rough --head $1 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4671 --out $D/ctl/$2.png --face laughHold_k60 --shapes "$HO" 2>&1 < /dev/null | tail -1 | cut -c1-160 >> $L
  echo "$2 exit ${PIPESTATUS[0]} sha $(sha256sum $D/ctl/$2.png 2>/dev/null | cut -c1-8) tree differs: $(git -C /tmp/wtJ status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
  [ -s $D/ctl/$2.png ] || { echo "STALL or no still: $2; memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}'); $(ps -eo pid,etime,pcpu,rss,cmd | rg 'vite|chrom' | head -3 | cut -c1-120 | tr '\n' '|')" >> $L; pkill -f "vite --port 467" 2>/dev/null; pkill -f ms-playwright/chromium 2>/dev/null; back; echo "STOPPED at $2 $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/control.done; exit 1; }; }
S /tmp/s113/pr1.rough.glb pr1_T
pkill -f "vite --port 467" 2>/dev/null
cat >> /tmp/wtJ/src/faces/head.ts <<'TS'

// SCRATCH CONTROL (B5853 (3)), in the run tree alone: the point colour is read at a point inside its triangle (centroid), not at the px middle.
for (const k of ["color_pars_vertex", "color_pars_fragment"]) (THREE.ShaderChunk as any)[k] = (THREE.ShaderChunk as any)[k].replace(/varying vec4 vColor/g, "centroid varying vec4 vColor");
(globalThis as any).__controlCentroid = [(THREE.ShaderChunk as any).color_pars_vertex.includes("centroid varying"), (THREE.ShaderChunk as any).color_pars_fragment.includes("centroid varying")];
TS
echo "control line appended: $(git -C /tmp/wtJ diff --stat | tail -1) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
S /tmp/s113/pr1.rough.glb pr1_C
S /tmp/s113/base.rough.glb base_C
pkill -f "vite --port 467" 2>/dev/null; back
echo "ALL stills $(ls $D/ctl/*.png 2>/dev/null | wc -l) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short=9 HEAD) memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/control.done
