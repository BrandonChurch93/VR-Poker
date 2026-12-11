#!/bin/bash
# B6352 (3), scratch read, turns no row, names nothing: the scratch sums alone (each fourth age's hold; no row's test) on 6a6963ec with
# keysend.ts of 7ed25e2f and ONE keys.ts variant laid in the working tree alone: f6, f12 = trial 3e8aa419's keys.ts with 6 / 12 turns of the
# arm after each lay of the floor (it has 3); t12 = today's keys.ts with KEYS_ARM_ALONE_TURNS 12 (it has 2). RUNS: <variant>.<seed>.
cd /home/user/workspace/vr; D=/dev/shm/b6352; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a; K=src/scenes/sal/built/keys.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6352-e TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6352-e ANOTHER PROCESS, stopped"; exit 1; }
for r in $RUNS; do v=${r%%.*}; s=${r##*.}
  [ "$(disk)" -lt 1450 ] && { st "B6352-e STOP: disk under 1,450"; break; }
  b=$(disk); L=$D/o/low.$r; echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
  t0=$(date +%s); git checkout -q --detach $C0; git show $H:$F > $F; cp $D/k/$v.ts $K; cp /dev/shm/b6324/t/zz.b6262.t.test.ts tests/
  PL_FORM=$v PL_SEED=$s PL_TIER=rough timeout 600 npx vitest run tests/zz.b6262.t.test.ts --project unit > $D/o/t.$r.log 2>&1; e=$?
  sed 's/\x1b\[[0-9;]*m//g' $D/o/t.$r.log | grep -o "T rough seed $s form $v: .*" > $D/o/h.$v.seed$s.txt
  kill $W 2>/dev/null; rm -f tests/zz.b6262.t.test.ts; git checkout -q -- $F $K; git checkout -q agent/sal2-wrist-trial
  st "B6352-e $r sums EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $D/o/h.$v.seed$s.txt), disk before $b low $(cat $L)"
done
st "B6352-e DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
