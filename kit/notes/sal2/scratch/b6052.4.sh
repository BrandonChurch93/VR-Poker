#!/bin/bash
# B6052 (4): the pot and the hand, nights 3, 7, 12, on the join (rows' commit 6a6963ec + keysend.ts of 7ed25e2f in the working tree alone, put back after). No source changed.
cd /home/user/workspace/vr; D=/tmp/k/b6052; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=$(cat /tmp/k/b6042/rows.hash); H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6052-4 TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; cp $D/zz.b6052.pot.test.ts tests/; st "B6052-4 START on $(git rev-parse HEAD), join"
for s in 3 7 12; do [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }; PT_SEED=$s npx vitest run tests/zz.b6052.pot.test.ts --project unit > $D/pt$s.log 2>&1; st "pot $s EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' $D/pt$s.log | grep "^PT " > $D/pot.join.seed$s.txt; done
rm -f tests/zz.b6052.pot.test.ts; git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6052-4 DONE tree $(git rev-parse --short=8 HEAD)"
