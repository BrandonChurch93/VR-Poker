#!/bin/bash
# SCRATCH q51.sh (B3527 (2)): f4 on the unit rows at 0.8 (with g1's rough); f5 = f4 with f2's edge key on film, built, on the page's film rows at 0.8 from his face's front (file of 3b8ee27f), then on the unit rows
C=3b8ee27fc698cde538be8e724fd551e535d6291b; rm -f /tmp/s75/q51.done /tmp/s75/q51.prog; exec > /tmp/s75/q51.out 2>&1
P() { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q51.prog; }
[ $(free -m | awk '/Mem/{print $7}') -lt 1500 ] && { echo LOWMEM > /tmp/s75/q51.done; exit 1; }
U="tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech"
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/f4.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb; cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb
ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_f4_08.log $U; P unitf4
bash /tmp/don/build2.sh f5 film /tmp/don/t18/f5.fit.json > /tmp/s75/f5.build 2>&1; P built
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f5.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_f5F08.log tests/world.donnie.mouthpage -t film; P f5F08
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/f5.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb; cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb
ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_f5_08.log $U; P unitf5
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q51.done
