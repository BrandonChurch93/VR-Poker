#!/bin/bash
# B6042 (6): the two mended money rows seen red. The rows' commit on a484f8f5 (test file alone). First on the join (keysend.ts of
# 7ed25e2f laid over in the working tree alone, put back after), then on the base as it stands. Only the money describes (-t against).
cd /home/user/workspace/vr; D=/tmp/k/b6042; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=$(cat $D/rows.hash); H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
sum() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests' | head -1; }
[ "$(git rev-parse HEAD)" = "$C" ] && [ -z "$(git status --short)" ] || { st "B6042-6 TREE NOT AS MEANT, stopped"; exit 1; }
st "B6042-6 START on $C"
run() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; return; }; local b=$(disk); npx vitest run tests/scene.sal.keys-part.test.ts --project unit -t "against" > $D/$1.log 2>&1; st "$1 money rows EXIT $? disk before $b | $(sum $D/$1.log)"; sed 's/\x1b\[[0-9;]*m//g' $D/$1.log | grep -E "^KEYS' PART AGAINST" > $D/$1.rows.txt; }
git show $H:$F > $F; st "B6042-6 JOIN: $F of 7ed25e2f laid over (diff to his: $(git diff $H -- $F | wc -l) lines)"
run join
git checkout -q -- $F; st "B6042-6 his file put back"
run base
git checkout -q agent/sal2-wrist-trial; st "B6042-6 DONE tree $(git rev-parse --short=8 HEAD)"
