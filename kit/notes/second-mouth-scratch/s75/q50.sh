#!/bin/bash
# SCRATCH q50.sh (B3527 (2)), after q49: f3 on the unit rows at 0.8 (with g1's rough); f3b (f3 with the left upMm 9.5 in place of 11.5) and f4 (f3b with the right side: toMm 28.5, upMm 8.5) on the page's film rows at 0.8 from his face's front, the committed file of 3b8ee27f
C=3b8ee27fc698cde538be8e724fd551e535d6291b; rm -f /tmp/s75/q50.done /tmp/s75/q50.prog; exec > /tmp/s75/q50.out 2>&1
P() { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q50.prog; }
until [ -s /tmp/s75/q49.done ]; do sleep 3; done
[ $(free -m | awk '/Mem/{print $7}') -lt 1500 ] && { echo LOWMEM > /tmp/s75/q50.done; exit 1; }
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/f3.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb; cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb
ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_f3_08.log tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech; P unitf3
bash /tmp/don/build2.sh f3b film /tmp/don/t18/f3b.fit.json > /tmp/s75/f3b.build 2>&1; bash /tmp/don/build2.sh f4 film /tmp/don/t18/f4.fit.json > /tmp/s75/f4.build 2>&1; P built
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f3b.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_f3bF08.log tests/world.donnie.mouthpage -t film; P f3bF08
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f4.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_f4F08.log tests/world.donnie.mouthpage -t film; P f4F08
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q50.done
