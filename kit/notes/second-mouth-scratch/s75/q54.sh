#!/bin/bash
# SCRATCH q54.sh (after q53): f8 on the 50 unit rows at 0.8 (with g1's rough, as f3 to f5 were read); f9 = f8 with upperRowWideIn.film.mouthSmileRight 1.19 to 1.15 (the picture's left side's reach at the laugh; nothing else), on the page's 13 film rows at 0.8 from the front and on the 50 unit rows
C=3b8ee27fc698cde538be8e724fd551e535d6291b; rm -f /tmp/s75/q54.done /tmp/s75/q54.prog; exec > /tmp/s75/q54.out 2>&1
P() { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q54.prog; }
U="tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech"
until [ -s /tmp/s75/q53.done ]; do sleep 3; done
[ $(free -m | awk '/Mem/{print $7}') -lt 1500 ] && { echo LOWMEM > /tmp/s75/q54.done; exit 1; }
unit() { rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$1.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb; cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb; ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_$1_08.log $U; P unit$1; }
unit f8
bash /tmp/don/build2.sh f9 film /tmp/don/t18/f9.fit.json > /tmp/s75/f9.build 2>&1; P built
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f9.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_f9F08.log tests/world.donnie.mouthpage -t film; P f9F08
unit f9
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q54.done
