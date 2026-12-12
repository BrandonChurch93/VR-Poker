#!/bin/bash
# B6818: the scratch read zz.b6818.f (the reader zz.b6647.l with the fall printed with all digits and ages to +100), rough, one process, on the build named by env BUILD (a hash) + keysend.ts of 7ed25e2f laid in
# the working tree alone and put back. Out to /dev/shm/b6792/f/l.$TAG.seed<night>.txt. No start under 1,640 MB; stopped under 1,600 MB (B6647).
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=${OUT:-/dev/shm/b6792/f}; mkdir -p $O
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$BUILD
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6818-f TREE NOT AT REST, no start"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6818-f ANOTHER PROCESS RUNS, stopped"; exit 1; }
for s in ${NIGHTS:-14 27}; do
  d=$(disk); [ "$d" -lt 1640 ] && { st "B6818-f NO START: root $d under 1,640"; break; }
  L=$O/low.l.$TAG.$s; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; [ "$x" -lt 1600 ] && pkill -f vitest; sleep 2; done ) & W=$!
  t0=$(date +%s)
  git checkout -q --detach $C1; git show $H:$F > $F; cp /dev/shm/b6792/t/zz.b6818.f.test.ts tests/
  PL_SEED=$s PL_TIER=rough timeout 300 npx vitest run tests/zz.b6818.f.test.ts --project unit > $O/t.l.$TAG.$s.log 2>&1; e=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/t.l.$TAG.$s.log | grep -o "K rough seed $s.*" > $O/l.$TAG.seed$s.txt
  kill $W 2>/dev/null; back
  st "B6818-f $TAG night $s (rough) on ${C1:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $O/l.$TAG.seed$s.txt), disk before $d low $(cat $L)"
done
st "B6818-f $TAG DONE, tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
