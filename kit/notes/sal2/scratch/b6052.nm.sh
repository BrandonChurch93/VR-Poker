#!/bin/bash
# Sal's next must, nights 11 and 3, on the join (rows' commit 6a6963ec + keysend.ts of 7ed25e2f in the working tree alone, put back after). No source changed.
cd /home/user/workspace/vr; D=/tmp/k/b6052; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=$(cat /tmp/k/b6042/rows.hash); H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6052-nm TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; cp $D/zz.b6052.nextmust.test.ts tests/; st "B6052-nm START on $(git rev-parse HEAD), join"
for s in 11; do [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }; NM_SEED=$s npx vitest run tests/zz.b6052.nextmust.test.ts --project unit > $D/nm2.$s.log 2>&1; st "nm $s EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' $D/nm$s.log | grep "^NM " > $D/nextmust2.join.seed$s.txt; done
rm -f tests/zz.b6052.nextmust.test.ts; git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6052-nm DONE tree $(git rev-parse --short=8 HEAD)"
