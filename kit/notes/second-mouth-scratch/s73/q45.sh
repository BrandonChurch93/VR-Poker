#!/bin/bash
# SCRATCH q45.sh (Report 85 NEXT (d)): after q44: the film trial f2 (the rough row's edge key given to film, edgeByTier.film; film 371c029bd627) on the page's 12 film rows at headShare 0.8, then my rim rows on it
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s73/q45.done; exec > /tmp/s73/q45.out 2>&1
until [ -s /tmp/s73/q44.done ]; do sleep 3; done
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f2.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_f2F08.log tests/world.donnie.mouthpage -t film
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/f2.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb; cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb
ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_f2_08.log tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s73/q45.done
