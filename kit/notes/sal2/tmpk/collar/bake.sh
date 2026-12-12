#!/bin/bash
# bake.sh <out dir> '<json of the wing's numbers>' : the trial's two glbs, from b770b17a's files (no morph), into /tmp only.
set -e
out=$1; mkdir -p $out
cp /tmp/k/collar/b77/sal-body.rough.glb /tmp/k/collar/b77/sal-body.film.glb $out/
cd /home/user/workspace/vr
WING="$2" FACES_BODY_DIR=$out FACES_HEAD_DIR=public/assets/men npx tsx /tmp/k/collar/trial.mts 2>&1 | cut -c1-260
