#!/bin/bash
# B6041 (6), the read before the build: the elbow's circle on a484f8f5 as it stands (no source file changed), seeds 3 and 7.
cd /home/user/workspace/vr; D=/tmp/k/b6041; L=$D/l6; mkdir -p $L; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
A=a484f8f5125e1039fe4c404f619db889bdbada54
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -n "$(git status --short)" ] && { st "B6041-6r2 TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $A
cp $D/zz.b6041.elbowside.test.ts tests/
st "B6041-6r2 START on $(git rev-parse HEAD)"
npx tsc --noEmit > $L/tsc.r2.log 2>&1; e=$?; st "b8 tsc EXIT $e"
if [ $e = 0 ]; then
  for p in "3 101164" "7 72516"; do set -- $p; [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }; b=$(disk); PB_SEED=$1 PB_FIRST=$2 npx vitest run tests/zz.b6041.elbowside.test.ts --project unit > $L/eb2.$1.log 2>&1; st "b8 elbowside2 $1 EXIT $? disk before $b"; done
fi
rm -f tests/zz.b6041.elbowside.test.ts
git checkout -q agent/sal2-wrist-trial; st "B6041-6r2 DONE tree $(git rev-parse --short=8 HEAD)"
