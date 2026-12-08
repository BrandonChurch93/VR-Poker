#!/bin/bash
# SCRATCH q52.sh (second start: gL1 rough is n7s fit with 11 on the raw rough 0ede6f9a by build6.sh, a0ac72eb; the first start built on the old raw by mistake and was stopped) (B3527 (3), B3495 (1)): L1 (lowerRowUpAtJawOpenMm 11 in place of 12, nothing else) laid on g1's fit, against the base (g1's rough 78be11c8, film b48f5f03) on the 50 unit rows and the page's 26 rows at headShare 0.8 (the faces' two values laid) and at the tree's 0.6; file of 3b8ee27f
C=3b8ee27fc698cde538be8e724fd551e535d6291b; rm -f /tmp/s75/q52.done /tmp/s75/q52.prog; exec > /tmp/s75/q52.out 2>&1
P() { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q52.prog; }
M() { [ $(free -m | awk '/Mem/{print $7}') -lt 1500 ] && { echo LOWMEM > /tmp/s75/q52.done; exit 1; }; }
U="tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech"
heads() { mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/gL1.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb; cp /tmp/hd/gL1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb; }
M; rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; heads; ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_gL1_08.log $U; P unit08
M; rm -rf /tmp/lay; mkdir -p /tmp/lay; heads; ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_gL1_06.log $U; P unit06
M; rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/gL1.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_gL1R08.log tests/world.donnie.mouthpage -t rough; P R08
M; rm -rf /tmp/lay; ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/gL1.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_gL1R06.log tests/world.donnie.mouthpage -t rough; P R06
M; rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/gL1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_gL1F08.log tests/world.donnie.mouthpage -t film; P F08
M; rm -rf /tmp/lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/gL1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_gL1F06.log tests/world.donnie.mouthpage -t film; P F06
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q52.done
