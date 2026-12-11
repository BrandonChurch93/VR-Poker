#!/bin/bash
# B6032 (4)(5): the read of my rows on the join (a484f8f5 + his keysend.ts of 7ed25e2f, working tree alone). Disk before each; floor 1,400 MB.
cd /home/user/workspace/vr; D=/tmp/k/b6013; L=$D/l.b6; mkdir -p $L
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
A=a484f8f5125e1039fe4c404f619db889bdbada54; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
[ -n "$(git status --short)" ] && { st "B6032 TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $A; git show $H:$F > $F
st "B6032 START on $(git rev-parse HEAD) + $F of 7ed25e2f (diff to his: $(git diff $H -- $F | wc -l) lines; changed files: $(git status --short | tr '\n' ' '))"
npx tsc --noEmit > $L/tsc.log 2>&1; st "b6 tsc EXIT $?"
run() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; return; }; b=$(disk); n=$(basename $1 .test.ts); npx vitest run "$@" > $L/$n.log 2>&1; e=$?; st "b6 $n EXIT $e disk before $b | $(sed 's/\x1b\[[0-9;]*m//g' $L/$n.log | grep -E '^ +Tests' | head -1)"; }
run tests/scene.sal.keys-part.test.ts --project unit
probe() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; return; }
  local n=$1 s=$2; f=zz.b6013.probe.test.ts
  first=$(sed 's/\x1b\[[0-9;]*m//g' $L/scene.sal.keys-part.log | grep "^KEYS' PART rough, seed $s:" | head -1 | sed -E 's/.*"take the keys" ([0-9]+) to.*/\1/')
  case "$first" in ''|*[!0-9]*) st "b6 $n: no first tick read, probe not run"; return;; esac
  cp $D/$f tests/$f; b=$(disk); PB_SEED=$s PB_FIRST=$first npx vitest run tests/$f --project unit > $L/$n.log 2>&1; e=$?; rm -f tests/$f; st "b6 $n first $first EXIT $e disk before $b"; }
probe pb3 3
probe pb7 7
run tests/scene.sal.body-wholestep.test.ts --project unit
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6032 DONE tree $(git rev-parse --short=8 HEAD)"
