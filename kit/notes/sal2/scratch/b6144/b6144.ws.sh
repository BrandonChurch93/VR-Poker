#!/bin/bash
# B6144 (1): tests/scene.sal.body-wholestep.test.ts read on the UNMENDED join WITHOUT the trial
# (6a6963ec + keysend.ts of 7ed25e2f in the working tree alone, put back after). One process. Logs at /dev/shm/b6144/t.
cd /home/user/workspace/vr; D=/dev/shm/b6144/t; mkdir -p $D; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=6a6963ecfea45e8015421272cfe96a7a4118fc6a; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6144-ws TREE NOT EMPTY, stopped"; exit 1; }
[ "$(disk)" -ge 1450 ] || { st "B6144-ws STOP: disk under 1,450"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; st "B6144-ws START on $(git rev-parse HEAD), unmended join"
b=$(disk); npx vitest run tests/scene.sal.body-wholestep.test.ts --project unit --reporter=verbose > $D/ws.log 2>&1 &
P=$!; low=$b
while kill -0 $P 2>/dev/null; do d=$(disk); [ "$d" -lt "$low" ] && low=$d; if [ "$d" -lt 1450 ]; then kill $P; st "B6144-ws STOP: disk $d under 1,450, run killed"; fi; sleep 5; done
wait $P; st "B6144-ws wholestep EXIT $? disk before $b lowest $low"
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6144-ws DONE tree $(git rev-parse --short=8 HEAD)"
