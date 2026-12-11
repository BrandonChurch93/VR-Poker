#!/bin/bash
# B6442: after the first pair of the others' files is through, the queue is stopped BETWEEN runs, the two short reads of (4) are run
# (one process), and the queue's other six runs go on in their order by b6429.n.sh (no start with root under 1,562 MB).
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b6429/o
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$(cat /dev/shm/b6429/trial.hash)
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.b6380.*.ts tests/zz.b6262.*.ts tests/zz.b6442.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
until grep -q "B6429-m x.after.men.salholdstands" $S; do sleep 0.3; done
pkill -f b6429.w.sh; pkill -f b6429.m.sh; sleep 1; pkill -f 'vitest'; sleep 1
until ! pgrep -f 'vitest' > /dev/null && ! pgrep -x git > /dev/null; do sleep 0.5; done
back
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6442-s TREE NOT AT REST after the stop, stopped"; exit 1; }
st "B6442-s the queue stopped between runs, tree at rest"
for s in 14 27; do
  d=$(disk); [ "$d" -lt 1562 ] && { st "B6442-s NO START (B6442 (2)): root $d under 1,562"; exit 1; }
  L=$O/low.e.$s; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; sleep 2; done ) & W=$!
  t0=$(date +%s)
  git checkout -q --detach $C1; git show $H:$F > $F; cp /dev/shm/b6380/t/zz.b6442.e.test.ts tests/
  PL_FORM=trial PL_SEED=$s PL_TIER=rough timeout 600 npx vitest run tests/zz.b6442.e.test.ts --project unit > $O/t.e.$s.log 2>&1; e=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/t.e.$s.log | grep -o "Y rough seed $s form trial: .*" > $O/e.seed$s.txt
  kill $W 2>/dev/null; back
  st "B6442-s e.$s on ${C1:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $O/e.seed$s.txt), disk before $d low $(cat $L)"
done
st "B6442-s reads DONE tree $(git rev-parse --short=8 HEAD)"
RUNS="x.before.men.salglassbetween.test.ts x.after.men.salglassbetween.test.ts x.before.men.headturn.test.ts x.after.men.headturn.test.ts x.before.men.laughbuild.test.ts x.after.men.laughbuild.test.ts" bash /dev/shm/b6262/b6429.n.sh > /dev/shm/b6429/n.log 2>&1
