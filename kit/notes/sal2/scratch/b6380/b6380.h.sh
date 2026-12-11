#!/bin/bash
# B6380 (2), (3), reads on scratch that turn no row and name nothing; NO src line changed by the probe. On 6a6963ec with keysend.ts of 7ed25e2f:
# the scratch probe zz.b6380.a.test.ts (the hold at every matrix update of one drawing; the lift's own points at keysHandOver's end).
# RUNS: <form>.<seed>; form today = keys.ts as 6a6963ec has it; form floor = trial 3e8aa419's keys.ts laid in the working tree alone (no print).
cd /home/user/workspace/vr; D=/dev/shm/b6380; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a; K=src/scenes/sal/built/keys.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6380-h TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6380-h ANOTHER PROCESS, stopped"; exit 1; }
for r in $RUNS; do v=${r%%.*}; s=${r##*.}
  [ "$(disk)" -lt 1450 ] && { st "B6380-h STOP: disk under 1,450"; break; }
  b=$(disk); L=$D/o/low.$r; echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
  t0=$(date +%s); git checkout -q --detach $C0; git show $H:$F > $F; [ "$v" = floor ] && cp /dev/shm/b6324/keys.ts $K; cp $D/t/zz.b6380.a.test.ts tests/
  PL_AGES=${AGES:-16,24,28,44,56} PL_FORM=$v PL_SEED=$s PL_TIER=rough timeout 600 npx vitest run tests/zz.b6380.a.test.ts --project unit > $D/o/t.$r.log 2>&1; e=$?
  sed 's/\x1b\[[0-9;]*m//g' $D/o/t.$r.log | grep -o "P rough seed $s form $v: .*" > $D/o/h.$v.seed$s.txt
  kill $W 2>/dev/null; rm -f tests/zz.b6380.a.test.ts; git checkout -q -- $F $K; git checkout -q agent/sal2-wrist-trial
  st "B6380-h $r sums EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $D/o/h.$v.seed$s.txt), disk before $b low $(cat $L)"
done
st "B6380-h DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
