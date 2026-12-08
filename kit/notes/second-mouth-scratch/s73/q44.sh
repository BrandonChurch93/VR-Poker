#!/bin/bash
# SCRATCH q44.sh (B3471 E): after q42: 8 rough stills at headShare 0.8 (the faces' two values laid, as s72 and s73) of the join's fit 6d6ee6fb and j1 7e2c6482: the laugh's peak and the widest spoken
# frame (A6.79.json frame 171, the whole face faceAt gives: /tmp/s73/mouth171.json "all"), close and from the seat. Then q43's reads from the face's front.
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s73/q44.done /tmp/s73/drawn74.done; exec > /tmp/s73/q44.out 2>&1; mkdir -p /tmp/s74/st
until [ -s /tmp/s73/q42.done ]; do sleep 2; done; rm -rf /tmp/lay
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/lay08/config/showcase.json config/showcase.json
echo "tree $(git rev-parse HEAD) config: $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s74/draw.log
L=$(cat /tmp/hd/shapes.json); A=$(python3 -c "import json; print(json.dumps(json.load(open('/tmp/s73/mouth171.json'))['all']))")
for fov in 26.3 70; do for kind in jn j1; do for face in laugh spoken; do
  [ $face = laugh ] && { N=laughPeakA62f; S=$L; } || { N=A6.79frame171; S=$A; }
  xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier rough --head /tmp/hd/$kind.rough.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $fov --drawer gl --port 4611 --out /tmp/s74/st/${kind}_rough_${face}_$fov.png --face $N --shapes "$S" 2>&1 | tail -1 | cut -c1-160 >> /tmp/s74/draw.log
  echo "$kind rough $face $fov $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s74/draw.log
done; done; done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DRAWN wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s73/drawn74.done
rm -rf /tmp/lay; cp -r /tmp/layF06 /tmp/lay
for n in g1 n7 jn; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_${n}RF06.log tests/world.donnie.mouthpage -t rough; done
echo "roughF06 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s73/q44.prog
rm -rf /tmp/lay; cp -r /tmp/layF /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_g1FF08.log tests/world.donnie.mouthpage -t film
echo "filmF08 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s73/q44.prog
rm -rf /tmp/lay; cp -r /tmp/layF06 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_g1FF06.log tests/world.donnie.mouthpage -t film
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s73/q44.done
