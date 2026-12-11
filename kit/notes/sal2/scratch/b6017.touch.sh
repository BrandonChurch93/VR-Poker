#!/bin/bash
# B6017 (4): the touch probe's runner. On a484f8f5 as it lies; the probe copied into tests/, run, removed. Disk before; floor 1,400 MB.
cd /home/user/workspace/vr; D=/tmp/k/b6013
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
[ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; exit 1; }
git checkout -q --detach a484f8f5125e1039fe4c404f619db889bdbada54; st "touch: on $(git rev-parse --short=8 HEAD)"
cp $D/zz.b6017.touch.test.ts tests/zz.b6017.touch.test.ts
b=$(disk); npx vitest run tests/zz.b6017.touch.test.ts --project unit > $D/touch.log 2>&1; e=$?
rm -f tests/zz.b6017.touch.test.ts
st "touch probe EXIT $e disk before $b"
git checkout -q agent/sal2-wrist-trial; st "TOUCH DONE tree $(git rev-parse --short=8 HEAD)"
