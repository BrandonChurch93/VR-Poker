#!/bin/bash
# one.sh <name> <tier>: the still at the touch, the tree as it stands (the drawer: scratch/b5544.keys.v4.take.mjs.txt, unchanged)
cd /home/user/workspace/vr
D=/tmp/k/b5942/d; mkdir -p $D/$1
echo "TREE $(git rev-parse HEAD) $(git status --short | wc -l) changed; body $(sha256sum public/assets/men/sal-body.$2.glb | cut -c1-8) head $(sha256sum public/assets/men/sal-head.$2.glb | cut -c1-8); disk $(df -m / | tail -1 | awk '{print $4}') MB; START $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/$1.log
AGES=29 SEED=7 LOST=72515 FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men timeout 1200 node /tmp/k/keys/v4/take.mjs $D/$1 $2 >> $D/$1.log 2>&1
echo "EXIT $? disk $(df -m / | tail -1 | awk '{print $4}') MB $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/$1.log
