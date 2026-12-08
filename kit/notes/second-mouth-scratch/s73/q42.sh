#!/bin/bash
# SCRATCH q42.sh: g1 (rough 78be11c8 + film b48f5f03) at the tree's own pose (headShare 0.6): my five unit files, then the page's 12 film rows; then the join's film db9ba1f1 on the page's film rows at 0.8
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s73/q42.done; exec > /tmp/s73/q42.out 2>&1
U="tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech tests/scene.donnie.mouth-neck"
rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men
cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb; cp /tmp/hd/g1.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb
ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit5_g1_06.log $U --reporter=json --outputFile=/tmp/slit/unit5_g1_06.json
rm -rf /tmp/lay; echo "unit06 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s73/q42.prog
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_g1F06.log tests/world.donnie.mouthpage -t film
echo "pgfilm06 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s73/q42.prog
cp -r /tmp/lay08 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/jn.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_jnF08.log tests/world.donnie.mouthpage -t film
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s73/q42.done
