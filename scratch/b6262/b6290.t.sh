#!/bin/bash
# B6290 (3), scratch, read-only print, no mend: the sums of rows (h) and (i) on every tick of ages 1 to 96 by the scratch print
# zz.b6262.t.test.ts (the rows' own sums; the rows themselves stop at the world's last tick of the action + 12) on TODAY's join
# (6a6963ec + keysend.ts of 7ed25e2f laid in the working tree alone). One run at a time; the tree put back after EACH run.
cd /home/user/workspace/vr; D=/dev/shm/b6262; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.b6262.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] || { st "B6290-t TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6290-t ANOTHER PROCESS, stopped"; exit 1; }
mkdir -p $D/h
for r in $RUNS; do
  [ "$(disk)" -lt 1450 ] && { st "B6290-t STOP: disk under 1,450"; break; }
  t=${r%%.*}; s=${r##*.}
  b=$(disk); L=$D/h/low.$r; echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
  git checkout -q --detach $C0; git show $H:$F > $F; cp $D/zz.b6262.t.test.ts tests/; t0=$(date +%s)
  PL_FORM=today PL_SEED=$s PL_TIER=$t timeout 900 npx vitest run tests/zz.b6262.t.test.ts --project unit > $D/h/t.$r.log 2>&1; e=$?
  kill $W 2>/dev/null
  sed 's/\x1b\[[0-9;]*m//g' $D/h/t.$r.log | grep -o "T $t seed $s form today: .*" > $D/h/h.$t.seed$s.txt
  back; st "B6290-t $r on 6a6963ec sums EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"
done
st "B6290-t DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
