#!/bin/bash
# B6352 (5) first, a read on scratch that turns no row and names nothing: my own row (a) to (e) of tests/scene.sal.keys-part.test.ts, the one
# test by name, rough, seed 3, on 6a6963ec as it stands (its own keysend.ts; no file laid, no line changed).
cd /home/user/workspace/vr; D=/dev/shm/b6352; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6352-f TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6352-f ANOTHER PROCESS, stopped"; exit 1; }
[ "$(disk)" -lt 1450 ] && { st "B6352-f STOP: disk under 1,450"; exit 1; }
b=$(disk); L=$D/o/low.c3; echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
t0=$(date +%s); git checkout -q --detach $C0
timeout 600 npx vitest run --project unit --project nights tests/scene.sal.keys-part.test.ts -t "rough: night.first, seed 3: no tick shows the keys moving with no hand at them" > $D/o/c3.log 2>&1; e=$?
kill $W 2>/dev/null; git checkout -q agent/sal2-wrist-trial
st "B6352-f row (c) seed 3 on 6a6963ec EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"
st "B6352-f DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
