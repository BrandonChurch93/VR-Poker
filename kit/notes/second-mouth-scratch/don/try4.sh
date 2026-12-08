#!/bin/bash
# SCRATCH try4.sh <name> <tier>: Donnie's mouth rows for one tier on 1a474c98e with /tmp/hd/<name>.<tier>.glb laid in as his head of that tier
N=$1; T=$2; rm -rf /tmp/lay; mkdir -p /tmp/lay/public/assets/men; cp /tmp/hd/$N.$T.glb /tmp/lay/public/assets/men/donnie-head.$T.glb
bash /tmp/don/one.sh 1a474c98ea3379391e43dbbbf18f5fef2b63f3dd /tmp/don/try4_$N.log tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-reach.test.ts tests/scene.donnie.mouth-tone.test.ts tests/scene.donnie.mouth-neck.test.ts tests/scene.donnie.mouth-tongue-width.test.ts tests/scene.donnie.mouth-speech.test.ts -t "$T"
rm -rf /tmp/lay
