#!/bin/bash
# SCRATCH q41.sh (B3446 (2)): after the page's film rows on g1 at 0.8 (started by q40.sh): the sheet's 16 stills at headShare 0.8 with the faces' two values laid (as s72), then the join's film page rows at 0.8
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s73/q41.done /tmp/s73/drawn.done; exec > /tmp/s73/q41.out 2>&1
until [ -s /tmp/slit/pg_g1F08.log.done ]; do sleep 2; done; rm -rf /tmp/lay
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/lay08/config/showcase.json config/showcase.json
echo "tree $(git rev-parse HEAD) config: $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) $(rg -o '"eyeComfortDegrees"\s*:\s*\{[^}]*\}' config/showcase.json | tr -d '\n' | cut -c1-120) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s73/draw.log
L=$(cat /tmp/hd/shapes.json); A='{"viseme_aa":1,"jawOpen":0.749}'
for t in rough film; do for fov in 26.3 70; do for kind in jn g1; do for face in laugh aaWidest; do
  [ $face = laugh ] && { N=laughPeakA62f; S=$L; } || { N=aaWidest; S=$A; }
  xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier $t --head /tmp/hd/$kind.$t.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $fov --drawer gl --port 4611 --out /tmp/s73/st/${kind}_${t}_${face}_$fov.png --face $N --shapes "$S" 2>&1 | tail -1 | cut -c1-160 >> /tmp/s73/draw.log
  echo "$kind $t $face $fov $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s73/draw.log
done; done; done; done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DRAWN wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s73/drawn.done
echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s73/q41.done
