#!/bin/bash
# B6013 (5): the build's runs, one at a time, on the tree as checked out. Disk before each.
cd /home/user/workspace/vr; D=/tmp/k/b6013; L=$D/l.$1; mkdir -p $L
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
st "RUNS $1 START on $(git rev-parse HEAD)"
npx tsc --noEmit > $L/tsc.log 2>&1; st "$1 tsc EXIT $?"
shift_done=0
for f in ${RUNS:-tests/world.sal.bodymask.test.ts tests/scene.sal.body-wholestep.test.ts tests/scene.sal.keys-part.test.ts tests/table.keysend.test.ts}; do
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }
  b=$(disk); n=$(basename $f .test.ts); npx vitest run $f --project unit > $L/$n.log 2>&1; e=$?
  st "$1 $n EXIT $e disk before $b | $(sed 's/\x1b\[[0-9;]*m//g' $L/$n.log | grep -E '^ +Tests ' | tr -s ' ')"
done
st "RUNS $1 DONE"
