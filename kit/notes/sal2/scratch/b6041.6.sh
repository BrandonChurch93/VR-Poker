#!/bin/bash
# B6041 (6): the one build of way (d), 114765f1 on a484f8f5. Red row first (the keys' part, 16 rows), then the 27 of body-wholestep
# and my per-tick probe on seeds 3 and 7; first on the build as it stands, then on the join (keysend.ts of 7ed25e2f laid over in the
# working tree alone, put back after). One process at a time; disk before each; floor 1,400 MB.
cd /home/user/workspace/vr; D=/tmp/k/b6041; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=114765f18a8865702e0fdf3e9a9361d21ab9bb41; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
sum() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests' | head -1; }
[ -n "$(git status --short)" ] && { st "B6041-6 TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C
part() { # $1 label, $2 log dir
  local L=$2; mkdir -p $L
  cp /tmp/k/b6013/zz.b6013.probe.test.ts tests/
  npx tsc --noEmit > $L/tsc.log 2>&1; local e=$?; st "$1 tsc EXIT $e"
  if [ $e = 0 ]; then
    for t in scene.sal.keys-part scene.sal.body-wholestep; do
      [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }
      local b=$(disk); npx vitest run tests/$t.test.ts --project unit > $L/$t.log 2>&1; st "$1 $t EXIT $? disk before $b | $(sum $L/$t.log)"
    done
    for p in "3 101164" "7 72516"; do set -- $p $1x; [ "$(disk)" -lt 1400 ] && break; PB_SEED=$1 PB_FIRST=$2 npx vitest run tests/zz.b6013.probe.test.ts --project unit > $L/pb$1.log 2>&1; st "probe $1 EXIT $?"; sed 's/\x1b\[[0-9;]*m//g' $L/pb$1.log | grep "^PB tick" > $L/pb$1.raw.txt; perl /tmp/k/b6013/pb.pl $L/pb$1.raw.txt > $L/pb$1.pb.txt 2>&1; done
  fi
  rm -f tests/zz.b6013.probe.test.ts
}
st "B6041-6 START on $(git rev-parse HEAD)"
part b9 $D/l6b
git show $H:$F > $F; st "B6041-6 JOIN: $F of 7ed25e2f laid over (diff to his: $(git diff $H -- $F | wc -l) lines)"
part b10 $D/l6j
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6041-6 DONE tree $(git rev-parse --short=8 HEAD)"
