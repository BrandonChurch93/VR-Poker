#!/bin/bash
# B6013 (2): the probe's runner. The probe's own words are in its head (scratch/b6013.zz.probe.test.ts.txt). No file of the tree is changed:
# the probe is copied into tests/, run with --project unit, and removed. On the lay 65ae1d7d, then on kmt e59ec842 (for (iii) alone).
# Disk printed before each run; under 1,400 MB nothing starts.
cd /home/user/workspace/vr; D=/tmp/k/b6013
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
echo "START $(git rev-parse HEAD) disk $(disk) $(now)" >> $D/state
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
for pair in "lay 65ae1d7d97f42647d200b986abe008945fcfcf78" "kmt e59ec8426ef4aa0701a2ed7389b73a7d814ffbee"; do
  set -- $pair
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }
  git checkout -q --detach $2; st "$1: on $(git rev-parse --short=8 HEAD)"
  cp $D/zz.b6013.probe.test.ts tests/zz.b6013.probe.test.ts
  b=$(disk); npx vitest run tests/zz.b6013.probe.test.ts --project unit > $D/probe.$1.log 2>&1; e=$?
  rm -f tests/zz.b6013.probe.test.ts
  st "$1 probe EXIT $e disk before $b"
done
git checkout -q agent/sal2-wrist-trial; st "PROBE DONE tree $(git rev-parse --short=8 HEAD)"
