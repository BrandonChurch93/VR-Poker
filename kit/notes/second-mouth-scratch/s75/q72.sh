#!/bin/bash
# SCRATCH q72.sh: after q71: (a) 12 film stills at headShare 0.8 (the faces' two values laid, as s72) of the carried film b48f5f03 (g1) and of t2 (n7 with teethLightAfterLift.film {"1": 0.65}, 6bddf9a9):
# the laugh's peak and the widest spoken frame (A6.79.json frame 171), close from the seat (26.3), from the seat at 70, and close from his face's front; (b) t2's page film rows at 0.8 from the seat's eye,
# (c) b48's the same, (d) b48's page film rows at the tree's own pose (0.6) from his face's front.
C=1e60236be; rm -f /tmp/s75/q72.done; : > /tmp/s75/q72.prog; until [ -s /tmp/s75/q71.done ]; do sleep 3; done
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q72.prog; }
rm -rf /tmp/lay; cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/lay08/config/showcase.json config/showcase.json
echo "tree $(git rev-parse HEAD) config: $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s78/draw.log
L=$(cat /tmp/hd/shapes.json); A=$(python3 -c "import json; print(json.dumps(json.load(open('/tmp/s73/mouth171.json'))['all']))")
for eye in seat26.3 seat70 front26.3; do for kind in g1 t2; do for face in laugh spoken; do
  [ $face = laugh ] && { N=laughPeakA62f; S=$L; } || { N=A6.79frame171; S=$A; }
  case $eye in seat26.3) PL=0,1.25,0.898; F=26.3;; seat70) PL=0,1.25,0.898; F=70;; front26.3) PL=-0.1291,1.25,0.759; F=26.3;; esac
  xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier film --head /tmp/hd/$kind.film.glb --place $PL --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $F --drawer gl --port 4611 --out /tmp/s78/st/${kind}_film_${face}_$eye.png --face $N --shapes "$S" 2>&1 | tail -1 | cut -c1-160 >> /tmp/s78/draw.log
  echo "$kind film $face $eye $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s78/draw.log
done; done; done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DRAWN wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s78/drawn.done; P drawn
mkdir -p /tmp/lay/tests; cp -r /tmp/lay08/. /tmp/lay/; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/t2.film.glb DONNIE_MOUTHPAGE_EYE=seat" bash /tmp/don/oneb.sh $C /tmp/slit/pg_E_t2S08.log tests/world.donnie.mouthpage -t film; P t2S08
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb DONNIE_MOUTHPAGE_EYE=seat" bash /tmp/don/oneb.sh $C /tmp/slit/pg_E_b48S08.log tests/world.donnie.mouthpage -t film; P b48S08
rm -rf /tmp/lay; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_E_b48F06.log tests/world.donnie.mouthpage -t film; P b48F06
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q72.done
