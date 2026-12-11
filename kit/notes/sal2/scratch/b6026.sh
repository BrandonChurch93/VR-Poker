#!/bin/bash
# B6026 (3): parting by the trial's own changes. Tree: 494f1fb5 with the working-tree edit (b6026.edit.diff); nothing committed. Disk before each.
cd /home/user/workspace/vr; D=/tmp/k/b6013; L=$D/l.b5; mkdir -p $L
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/state; }
st "B6026 START on $(git rev-parse HEAD)"
for t in ticks ease rise weight noswivel place; do
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }
  b=$(disk); KEYS_TRY=$t npx vitest run tests/scene.sal.keys-part.test.ts --project unit -t "right elbow" > $L/$t.log 2>&1; st "b5 $t EXIT $? disk before $b"
done
git checkout -q -- src/scenes/sal/built/keys.ts src/scenes/sal/built/man.ts; git checkout -q agent/sal2-wrist-trial; st "B6026 DONE tree $(git rev-parse --short=8 HEAD)"
