#!/bin/bash
# q71: t2 (n7 with teethLightAfterLift.film {"1": 0.65}) on the mouth's unit rows at headShare 0.8, the base b48f5f03 on the same rows for before and after,
# then t2's page film rows at the tree's own pose (0.6) from his face's front, for the number beside.
C=1e60236be; rm -f /tmp/s75/q71.done; : > /tmp/s75/q71.prog; until [ -s /tmp/s75/q70.done ]; do sleep 3; done
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q71.prog; }
U="tests/scene.donnie.mouth-rim tests/scene.donnie.mouth-rows tests/scene.donnie.mouth-neck tests/scene.donnie.mouth-inside tests/scene.donnie.mouth-speech"
unit() { rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$1.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb; cp /tmp/hd/g1.rough.glb /tmp/lay/public/assets/men/donnie-head.rough.glb; ENVV="" bash /tmp/don/one.sh $C /tmp/slit/unit_$1_08.log $U; P unit$1; }
unit t2; unit g1
rm -rf /tmp/lay; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/t2.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_E_t2F06.log tests/world.donnie.mouthpage -t film; P t2F06
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q71.done
