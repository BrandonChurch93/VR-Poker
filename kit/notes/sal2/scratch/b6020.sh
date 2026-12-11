#!/bin/bash
# B6020 (5): the trial's reads, one at a time, on the tree as checked out (the trial's commit). Disk before each; floor 1,400 MB.
# The touch probe is B6017's with one change: the touch's tick is the action's first + 32 (was + 28). The whole-step probe is B6013's as it was.
# bodymask is run without --project unit (its own project); the others with it.
cd /home/user/workspace/vr; D=/tmp/k/b6013; L=$D/l.b2; mkdir -p $L
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
st "B6020 START on $(git rev-parse HEAD)"
[ -n "$(git status --short)" ] && { st "TREE NOT EMPTY, stopped"; exit 1; }
npx tsc --noEmit > $L/tsc.log 2>&1; st "b2 tsc EXIT $?"
probe() { # name file env...
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; return; }
  local n=$1 f=$2; shift 2; cp $D/$f tests/$f; b=$(disk); env "$@" npx vitest run tests/$f --project unit > $L/$n.log 2>&1; e=$?; rm -f tests/$f; st "b2 $n EXIT $e disk before $b"
}
probe touch zz.b6020.touch.test.ts X=1
probe pb3 zz.b6013.probe.test.ts PB_SEED=3 PB_FIRST=101164
probe pb7 zz.b6013.probe.test.ts PB_SEED=7 PB_FIRST=72516
run() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; return; }; b=$(disk); n=$(basename $1 .test.ts); npx vitest run "$@" > $L/$n.log 2>&1; e=$?; st "b2 $n EXIT $e disk before $b | $(sed 's/\x1b\[[0-9;]*m//g' $L/$n.log | grep -E '^ +Tests ' | tr -s ' ')"; }
run tests/world.sal.bodymask.test.ts
run tests/scene.sal.keys-part.test.ts --project unit
run tests/scene.sal.body-wholestep.test.ts --project unit
git checkout -q agent/sal2-wrist-trial; st "B6020 DONE tree $(git rev-parse --short=8 HEAD)"
