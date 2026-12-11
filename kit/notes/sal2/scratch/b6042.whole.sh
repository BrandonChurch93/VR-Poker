#!/bin/bash
# B6042 (6): the whole file tests/scene.sal.keys-part.test.ts (28 rows) once on the rows' commit as it stands (base a484f8f5, no join).
cd /home/user/workspace/vr; D=/tmp/k/b6042; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=$(cat $D/rows.hash)
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
sum() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests' | head -1; }
[ -z "$(git status --short)" ] || { st "B6042-whole TREE NOT EMPTY, stopped"; exit 1; }
[ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; exit 1; }
git checkout -q --detach $C; st "B6042-whole START on $(git rev-parse HEAD)"
npx tsc --noEmit > $D/whole.tsc.log 2>&1; st "whole tsc EXIT $?"
b=$(disk); npx vitest run tests/scene.sal.keys-part.test.ts --project unit > $D/whole.log 2>&1; st "whole file EXIT $? disk before $b | $(sum $D/whole.log)"
sed 's/\x1b\[[0-9;]*m//g' $D/whole.log | grep -E "^KEYS' PART" > $D/whole.rows.txt
git checkout -q agent/sal2-wrist-trial; st "B6042-whole DONE tree $(git rev-parse --short=8 HEAD)"
