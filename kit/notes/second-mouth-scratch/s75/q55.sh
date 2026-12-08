#!/bin/bash
# SCRATCH q55.sh (B3603 (2), (3)): the stills of f5's moved gum points (the seat's eye, 1600 x 900 at 26.3 degrees, headShare 0.8 with the faces' two values laid, as s73 was drawn), then f10 = f8 with upperRowWideIn.film.mouthSmileLeft 1.145 (aim: the right end's place 61) on the page's 13 film rows and the 50 unit rows
C=3b8ee27fc698cde538be8e724fd551e535d6291b; rm -f /tmp/s75/q55.done /tmp/s75/q55.prog /tmp/s76/draw.log; exec > /tmp/s75/q55.out 2>&1
P() { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q55.prog; }
while pgrep -f "build2.sh f9" >/dev/null; do sleep 2; done
[ $(free -m | awk '/Mem/{print $7}') -lt 1500 ] && { echo LOWMEM > /tmp/s75/q55.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/lay08/config/showcase.json config/showcase.json
echo "tree $(git rev-parse HEAD) config: $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s76/draw.log
L=$(cat /tmp/hd/shapes.json)
for job in "f5 rest" "f5 laugh" "f5pp rest" "f5pp laugh" "f5gp laugh" "g1 laugh" "b48pp laugh"; do set -- $job; extra=(); [ "$2" = laugh ] && extra=(--face laughPeakA62f --shapes "$L")
  xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier film --head /tmp/hd/$1.film.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out /tmp/s76/st/$1_$2.png "${extra[@]}" 2>&1 | tail -1 | cut -c1-160 >> /tmp/s76/draw.log
  echo "$1 $2 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s76/draw.log
done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
P "drawn stray $(git status --short | wc -l)"
cd /tmp; bash /tmp/don/build2.sh f10 film /tmp/don/t18/f10.fit.json > /tmp/s75/f10.build 2>&1; P built
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f10.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_f10F08.log tests/world.donnie.mouthpage -t film; P f10F08
U="tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech"
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/f10.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb; cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb; ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_f10_08.log $U; P unitf10
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q55.done
