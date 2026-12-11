#!/bin/bash
# B6058 (6): three files, each alone, on the join (rows' commit 6a6963ec + keysend.ts of 7ed25e2f in the working tree alone, put back after). No source changed.
cd /home/user/workspace/vr; D=/tmp/k/b6052; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=$(cat /tmp/k/b6042/rows.hash); H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6058-6 TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; st "B6058-6 START on $(git rev-parse HEAD), join"
for f in scene.sal.ended-pace men.squeeze scene.sal.plainchange; do [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }; npx vitest run tests/$f.test.ts --project unit > $D/r6.$f.log 2>&1; st "$f EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' $D/r6.$f.log | grep -E "^ +(✓|×|↓|❯) |^ *(Test Files|Tests) |MEASURED|FAIL|AssertionError|expected" | cut -c1-400 > $D/rows.join.$f.txt; done
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6058-6 DONE tree $(git rev-parse --short=8 HEAD)"
