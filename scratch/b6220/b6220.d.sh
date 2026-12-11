#!/bin/bash
# B6220 (4): one draw from the seat. The join as it stands (6a6963ec + keysend.ts of 7ed25e2f), working tree alone, put back after. One Chromium page.
cd /home/user/workspace/vr; D=/dev/shm/b6220; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6220-d TREE NOT EMPTY, stopped"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6220-d ANOTHER PROCESS RUNS, stopped"; exit 1; }
[ "$(disk)" -lt 1450 ] && { st "B6220-d STOP: disk under 1,450"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; st "B6220-d START on $(git rev-parse HEAD)"
b=$(disk); echo $b > $D/d/low; ( while :; do d=$(disk); [ "$d" -lt "$(cat $D/d/low)" ] && echo $d > $D/d/low; sleep 2; done ) & W=$!
SEED=${SEED:-7} AGE=${AGE:-56} timeout 900 node $D/draw.mjs $D/d ${TIER:-film} > $D/d/draw.log 2>&1; e=$?; kill $W 2>/dev/null
st "B6220-d ${TIER:-film} ${SEED:-7} age ${AGE:-56} EXIT $e disk before $b low $(cat $D/d/low)"
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial
st "B6220-d DONE tree $(git rev-parse --short=8 HEAD)"
