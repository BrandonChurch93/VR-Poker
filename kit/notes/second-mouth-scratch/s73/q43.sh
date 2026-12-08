#!/bin/bash
# SCRATCH q43.sh (B3446 (1)): the place from the face's front where it is UNKNOWN: rough at 0.6 (g1, n7, the join's fit), then film b48f5f03 at 0.8 and at 0.6; the page's own rows with one line (setCamera) changed in a /tmp lay
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s73/q43.done; exec > /tmp/s73/q43.out 2>&1
until [ -s /tmp/s73/q42.done ]; do sleep 3; done
rm -rf /tmp/lay; cp -r /tmp/layF06 /tmp/lay
for n in g1 n7 jn; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_${n}RF06.log tests/world.donnie.mouthpage -t rough; done
echo "roughF06 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s73/q43.prog
rm -rf /tmp/lay; cp -r /tmp/layF /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_g1FF08.log tests/world.donnie.mouthpage -t film
echo "filmF08 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s73/q43.prog
rm -rf /tmp/lay; cp -r /tmp/layF06 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_g1FF06.log tests/world.donnie.mouthpage -t film
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s73/q43.done
