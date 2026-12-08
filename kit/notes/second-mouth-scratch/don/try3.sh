#!/bin/bash
# SCRATCH try3.sh <name>: Donnie's mouth rows for film on 662d9103b with /tmp/hd/<name>.film.glb laid in as his film head
N=$1; rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$N.film.glb /tmp/lay/public/assets/men/donnie-head.film.glb
bash /tmp/don/one.sh 662d9103b780587399e3eae6ec64ba2a26cbb876 /tmp/don/try3_$N.log tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-reach.test.ts tests/scene.donnie.mouth-tone.test.ts tests/scene.donnie.mouth-neck.test.ts tests/scene.donnie.mouth-tongue-width.test.ts tests/scene.donnie.mouth-speech.test.ts -t "film"
rm -rf /tmp/lay
