#!/bin/bash
# B6550 (3), (5): the scratch read zz.b6550.h on d13ae142 + keysend.ts of 7ed25e2f, one process. Env: NIGHTS, TIER (rough|film), STP (true|false),
# WE (1|0), FORM (the print's word), BUDGET (seconds of run time after which no further night is started; 0 = none).
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b6550/o; mkdir -p $O
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$(cat /dev/shm/b6429/trial.hash)
TIER=${TIER:-rough}; STP=${STP:-true}; WE=${WE:-1}; FORM=${FORM:-room}; BUDGET=${BUDGET:-0}
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6550-h TREE NOT AT REST, no start"; exit 1; }
used=0
for s in $NIGHTS; do
  [ "$BUDGET" -gt 0 ] && [ "$used" -ge "$BUDGET" ] && { st "B6550-h $FORM: $used s used of $BUDGET, night $s and after NOT STARTED"; break; }
  d=$(disk); [ "$d" -lt 1500 ] && { st "B6550-h NO START (B6550 (5)): root $d under 1,500"; exit 1; }
  L=$O/low.$FORM.$s; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; sleep 2; done ) & W=$!
  t0=$(date +%s)
  git checkout -q --detach $C1; git show $H:$F > $F; cp /dev/shm/b6380/t/zz.b6550.h.test.ts tests/
  PL_E=$WE PL_STEPPED=$STP PL_FORM=$FORM PL_SEED=$s PL_TIER=$TIER timeout 600 npx vitest run tests/zz.b6550.h.test.ts --project unit > $O/t.$FORM.$s.log 2>&1; e=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/t.$FORM.$s.log | grep -o "G $TIER seed $s form $FORM: .*" > $O/h.$FORM.seed$s.txt
  kill $W 2>/dev/null; back
  dt=$(( $(date +%s) - t0 )); used=$(( used + dt ))
  st "B6550-h $FORM.$s ($TIER, stepped $STP, E $WE) on ${C1:0:8} EXIT $e, $dt s, lines $(wc -l < $O/h.$FORM.seed$s.txt), disk before $d low $(cat $L)"
done
st "B6550-h $FORM DONE, $used s, tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
