#!/bin/bash
# SCRATCH q40.sh (B3446 (2)): g1 on film and my five unit files on it, then the sheet's 16 stills.
# g1 = n7's fit + the piece rough_fu on raw rough 0ede6f9a; its film = the same fit on raw film 657a61c8 (built here as a check against the tree's b48f5f03)
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s73/q40.done; exec > /tmp/s73/q40.out 2>&1
(cd /tmp/don && bash /tmp/don/build2.sh g1 film /tmp/don/t18/n7.fit.json; bash /tmp/don/build6.sh g1chk /tmp/don/t18/n7.fit.json /tmp/s69/piece.rough_fu.npz)
U="tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech tests/scene.donnie.mouth-neck"
run() { # <suffix> <config lay or ->
  rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men; [ "$2" != - ] && cp -r $2/. /tmp/lay/
  cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb; cp /tmp/hd/g1.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb
  ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit5_g1_$1.log $U --reporter=json --outputFile=/tmp/slit/unit5_g1_$1.json
  rm -rf /tmp/lay; [ "$2" != - ] && cp -r $2 /tmp/lay
  ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_g1F$1.log tests/world.donnie.mouthpage -t film
  ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/jn.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_jnF$1.log tests/world.donnie.mouthpage -t film
  rm -rf /tmp/lay; echo "run $1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s73/q40.prog
}
run 08 /tmp/lay08
# the stills, at headShare 0.8 with the faces' two values laid (as s72)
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
run 06 -
echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s73/q40.done
