#!/bin/bash
# B6495: after men.headturn on the withdrawn trial is through, the queue is stopped BETWEEN runs; the read g of B6495 (4) is run on d13ae142
# (one process); then the withdrawn trial's run is let end (the two files left and scene.sal.body-wholestep), no start under 1,500 MB.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; O=/dev/shm/b6490/o
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C1=$(cat /dev/shm/b6429/trial.hash)
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
until grep -q "B6490-n x.after.men.headturn" $S; do sleep 0.3; done
pkill -f b6490.w.sh; pkill -f b6490.n.sh; sleep 1; pkill -f 'vitest'; sleep 1
until ! pgrep -f 'vitest' > /dev/null && ! pgrep -x git > /dev/null; do sleep 0.5; done
back
[ -z "$(git status --short)" ] && [ "$(git rev-parse HEAD)" = ff16c96a485b0334fda4c5d30cebbd7f64983f07 ] || { st "B6495-s TREE NOT AT REST after the stop, stopped"; exit 1; }
st "B6495-s the queue stopped between runs, tree at rest"
for s in $NIGHTS; do
  d=$(disk); [ "$d" -lt 1500 ] && { st "B6495-s NO START (B6495 (5)): root $d under 1,500"; exit 1; }
  L=$O/low.g.$s; echo $d > $L; ( while :; do x=$(disk); [ "$x" -lt "$(cat $L)" ] && echo $x > $L; sleep 2; done ) & W=$!
  t0=$(date +%s)
  git checkout -q --detach $C1; git show $H:$F > $F; cp /dev/shm/b6380/t/zz.b6495.g.test.ts tests/
  PL_FORM=d13 PL_SEED=$s PL_TIER=rough timeout 600 npx vitest run tests/zz.b6495.g.test.ts --project unit > $O/t.g.$s.log 2>&1; e=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/t.g.$s.log | grep -o "G rough seed $s form d13: .*" > $O/g.seed$s.txt
  kill $W 2>/dev/null; back
  st "B6495-s g.$s on ${C1:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $O/g.seed$s.txt), disk before $d low $(cat $L)"
done
st "B6495-s reads DONE tree $(git rev-parse --short=8 HEAD)"
RUNS="x.after.men.salholdstands.test.ts x.after.men.salglassbetween.test.ts x.after.scene.sal.body-wholestep.test.ts" bash /dev/shm/b6262/b6490.n.sh > /dev/shm/b6490/n2.log 2>&1
