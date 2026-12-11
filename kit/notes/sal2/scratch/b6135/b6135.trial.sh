#!/bin/bash
# B6135 (3): the fingers' trial read on the join (trial commit + keysend.ts of 7ed25e2f in the working tree alone). Logs at /dev/shm/b6135/t.
cd /home/user/workspace/vr; D=/dev/shm/b6135/t; mkdir -p $D; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=$(cat /dev/shm/b6135/trial.hash); H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
ok() { [ "$(disk)" -ge 1400 ] || { st "B6135-trial STOP: disk under 1,400"; return 1; }; }
[ -z "$(git status --short)" ] || { st "B6135-trial TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; cp /tmp/k/b6042/zz.b6042.places.test.ts tests/; st "B6135-trial START on $(git rev-parse HEAD), join"
for s in 3 7 11 12; do ok || break; b=$(disk); PL_SEED=$s npx vitest run tests/zz.b6042.places.test.ts --project unit > $D/pl$s.log 2>&1; st "trial places $s EXIT $? disk before $b"; sed 's/\x1b\[[0-9;]*m//g' $D/pl$s.log | grep "^PL " > $D/places.trial.seed$s.txt; done
rm -f tests/zz.b6042.places.test.ts
ok && { b=$(disk); npx vitest run tests/scene.sal.keys-part.test.ts --project unit --reporter=verbose > $D/kp.log 2>&1; st "trial keys-part EXIT $? disk before $b"; }
ok && { b=$(disk); npx vitest run tests/men.test.ts --project unit > $D/men.log 2>&1; st "trial men EXIT $? disk before $b"; }
ok && { b=$(disk); npx vitest run tests/scene.sal.body-wholestep.test.ts --project unit > $D/ws.log 2>&1; st "trial wholestep EXIT $? disk before $b"; }
ok && { b=$(disk); npx vitest run tests/world.sal.bodymask.whole.test.ts --project unit > $D/bm.log 2>&1; st "trial bodymask.whole EXIT $? disk before $b"; }
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6135-trial DONE tree $(git rev-parse --short=8 HEAD)"
