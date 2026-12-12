#!/bin/bash
cd /home/user/workspace/vr
n=t14
rm -rf /tmp/k/collar/o_$n /tmp/k/collar/clip
node /tmp/k/collar/cells.mjs /tmp/k/collar/o_$n $n=/tmp/k/collar/$n > /tmp/k/collar/o_$n.log 2>&1; echo CELLS_EXIT=$?
for t in film rough; do python3 /tmp/k/collar/bars.py /tmp/k/collar/o_$n/$n /tmp/k/collar/o1/aa $t; done
node /tmp/k/collar/cells.mjs /tmp/k/collar/clip $n=/tmp/k/collar/$n aa=/tmp/k/collar/aa --clip --nolook > /tmp/k/collar/clip.log 2>&1; echo CLIP_EXIT=$?
node /tmp/k/collar/cells.mjs /tmp/k/collar/clipL $n=/tmp/k/collar/$n aa=/tmp/k/collar/aa --clip > /tmp/k/collar/clipL.log 2>&1; echo CLIPL_EXIT=$?
FACES_BODY_DIR=/tmp/k/collar/$n FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.collar-yield-edges.test.ts tests/scene.sal.pitch30-clearance.test.ts --reporter=default > /tmp/k/collar/$n.rows.log 2>&1; echo ROWS_EXIT=$?
