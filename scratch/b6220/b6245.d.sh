#!/bin/bash
# B6245 (2): two plain film stills of the way in (draw2.mjs). The join as it stands (6a6963ec + keysend.ts of 7ed25e2f), working tree alone, put back after.
# One Chromium page: film night 7 age 8; no draw under 1,450 MB of root.
cd /home/user/workspace/vr; D=/dev/shm/b6220; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6245-d TREE NOT EMPTY, stopped"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6245-d ANOTHER PROCESS RUNS, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; st "B6245-d START on $(git rev-parse HEAD)"
for r in film.7.8.1450; do IFS=. read t s a floor <<< "$r"; O=$D/p.$t
  [ "$(disk)" -lt $floor ] && { st "B6245-d $t NOT DRAWN: disk under $floor"; break; }
  mkdir -p $O; b=$(disk); echo $b > $O/low; ( while :; do d=$(disk); [ "$d" -lt "$(cat $O/low)" ] && echo $d > $O/low; sleep 2; done ) & W=$!
  SEED=$s AGE=$a timeout 900 node $D/draw2.mjs $O $t > $O/draw.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6245-d $t $s age $a EXIT $e disk before $b low $(cat $O/low)"
done
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial
st "B6245-d DONE tree $(git rev-parse --short=8 HEAD)"
