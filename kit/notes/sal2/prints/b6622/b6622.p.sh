#!/bin/bash
# B6622 (3): the scratch read zz.b6622.p on d13ae142 + keysend.ts of 7ed25e2f, rough, one process, nights 14 and 27. Stop under 1,000 MB (B6622 (7)); no start under 1,500.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b6622/o; mkdir -p $O
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$(cat /dev/shm/b6429/trial.hash)
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6622-p TREE NOT AT REST, no start"; exit 1; }
[ "$(pgrep -fc 'vitest|chrome|chromium|vite')" = 0 ] || { st "B6622-p ANOTHER PROCESS RUNS, stopped"; exit 1; }
for s in ${NIGHTS:-14 27}; do
  d=$(disk); [ "$d" -lt 1500 ] && { st "B6622-p NO START: root $d under 1,500"; exit 1; }
  L=$O/low.p.$s; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; [ "$x" -lt 1000 ] && pkill -f vitest; sleep 2; done ) & W=$!
  t0=$(date +%s)
  git checkout -q --detach $C1; git show $H:$F > $F; cp /dev/shm/b6380/t/zz.b6622.p.test.ts tests/
  PL_STEPPED=${STP:-true} PL_SEED=$s PL_TIER=rough timeout 300 npx vitest run tests/zz.b6622.p.test.ts --project unit > $O/t.p.$s.log 2>&1; e=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/t.p.$s.log | grep -o "H rough seed $s.*" > $O/p.${STP:-true}.seed$s.txt
  kill $W 2>/dev/null; back
  st "B6622-p night $s (rough, stepped ${STP:-true}) on ${C1:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $O/p.${STP:-true}.seed$s.txt), disk before $d low $(cat $L)"
done
st "B6622-p DONE, tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
