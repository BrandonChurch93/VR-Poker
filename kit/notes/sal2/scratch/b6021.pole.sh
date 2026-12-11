#!/bin/bash
# B6021 (5): the pole probe's runner. On 494f1fb5 as it lies (no edit of the tree); the probe copied into tests/, run on seeds 3 and 7, removed. Disk before.
cd /home/user/workspace/vr; D=/tmp/k/b6013; L=$D/l.b4; mkdir -p $L
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach 494f1fb52c4bd6919c4e6b9fd9740132a3b66ad4; st "POLE START on $(git rev-parse HEAD)"
for pair in "3 101164" "7 72516"; do set -- $pair
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }
  cp $D/zz.b6021.pole.test.ts tests/zz.b6021.pole.test.ts; b=$(disk)
  PB_SEED=$1 PB_FIRST=$2 npx vitest run tests/zz.b6021.pole.test.ts --project unit > $L/pole$1.log 2>&1; e=$?
  rm -f tests/zz.b6021.pole.test.ts; st "b4 pole seed $1 EXIT $e disk before $b"
done
git checkout -q agent/sal2-wrist-trial; st "POLE DONE tree $(git rev-parse --short=8 HEAD)"
