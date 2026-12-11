#!/bin/bash
# (The first writing of this runner lost its copy and remove lines to a slip of mine; both runs ended at once with no file to read. Mended here.)
# B6041 (4): seeds 11 and 12 on the join (a484f8f5 + keysend.ts of 7ed25e2f, working tree alone). Scratch files copied in, removed after.
cd /home/user/workspace/vr; D=/tmp/k/b6041; L=$D/l4; mkdir -p $L; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
A=a484f8f5125e1039fe4c404f619db889bdbada54; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -n "$(git status --short)" ] && { st "B6041-4b TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $A; git show $H:$F > $F
cp $D/zz.b6041.side2.test.ts tests/
st "B6041-4b START on $(git rev-parse HEAD) + $F of 7ed25e2f (diff to his: $(git diff $H -- $F | wc -l) lines)"
npx tsc --noEmit > $L/tsc.log 2>&1; e=$?; st "b7 tsc EXIT $e"
if [ $e = 0 ]; then
  for s in 11 12; do [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }; b=$(disk); SD_SEED=$s npx vitest run tests/zz.b6041.side2.test.ts --project unit > $L/side2.$s.log 2>&1; st "b7 side2 $s EXIT $? disk before $b"; done
fi
rm -f tests/zz.b6041.side2.test.ts
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6041-4b DONE tree $(git rev-parse --short=8 HEAD)"
