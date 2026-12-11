#!/bin/bash
# B6568 (3c): the scratch read zz.b6568.t on today's join (6a6963ec + keysend.ts of 7ed25e2f), one process, tree put back.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b6568/o
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6568-t TREE NOT AT REST, no start"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6568-t ANOTHER PROCESS RUNS, stopped"; exit 1; }
d=$(disk); [ "$d" -lt 1500 ] && { st "B6568-t NO START: root $d under 1,500"; exit 1; }
L=$O/low.t; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; sleep 2; done ) & W=$!
t0=$(date +%s); git checkout -q --detach $C; git show $H:$F > $F; cp /dev/shm/b6380/t/zz.b6568.t.test.ts tests/
timeout 600 npx vitest run tests/zz.b6568.t.test.ts --project unit > $O/t.t.log 2>&1; e=$?
sed 's/\x1b\[[0-9;]*m//g' $O/t.t.log | grep -o "T: .*" > $O/t.track.txt
kill $W 2>/dev/null; rm -f tests/zz.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial
st "B6568-t on ${C:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $O/t.track.txt), disk before $d low $(cat $L), tree $(git rev-parse --short=8 HEAD)"
