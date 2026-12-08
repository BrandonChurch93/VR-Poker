#!/bin/bash
# SCRATCH try5.sh <name> <tier>: Donnie's mouth rows for one tier on 21ee77ff8 with /tmp/hd/<name>.<tier>.glb laid in as his head of that tier
N=$1; T=$2; rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$N.$T.glb /tmp/lay/public/assets/men/donnie-head.$T.glb
bash /tmp/don/one.sh 5cc5205068ec1dcc4baabf49e4579f2c429a1151 /tmp/don/try8_$N.log tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-reach.test.ts tests/scene.donnie.mouth-tone.test.ts tests/scene.donnie.mouth-neck.test.ts tests/scene.donnie.mouth-tongue-width.test.ts tests/scene.donnie.mouth-speech.test.ts -t "$T"
rm -rf /tmp/lay
