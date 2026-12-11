#!/bin/bash
# B6532 (5): the scratch read zz.b6532.p (reading P) on d13ae142 + keysend.ts of 7ed25e2f, rough, nights in $NIGHTS, one process.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b6532/o; mkdir -p $O
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$(cat /dev/shm/b6429/trial.hash)
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6532-p TREE NOT AT REST, no start"; exit 1; }
for s in $NIGHTS; do
  d=$(disk); [ "$d" -lt 1500 ] && { st "B6532-p NO START (B6532 (5)): root $d under 1,500"; exit 1; }
  L=$O/low.p.$s; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; sleep 2; done ) & W=$!
  t0=$(date +%s)
  git checkout -q --detach $C1; git show $H:$F > $F; cp /dev/shm/b6380/t/zz.b6532.p.test.ts tests/
  PL_CTRL=${CTRL:-0} PL_ORDER=${ORD:-D-first} PL_FORM=d13 PL_SEED=$s PL_TIER=rough timeout 600 npx vitest run tests/zz.b6532.p.test.ts --project unit > $O/t.p.$s.log 2>&1; e=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/t.p.$s.log | grep -o "P rough seed $s form d13: .*" > $O/p${SUF:-}.seed$s.txt
  kill $W 2>/dev/null; back
  st "B6532-p p.$s on ${C1:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $O/p${SUF:-}.seed$s.txt), disk before $d low $(cat $L)"
done
st "B6532-p DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
