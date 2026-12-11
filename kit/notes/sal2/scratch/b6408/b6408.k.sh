#!/bin/bash
# B6408 (1), (4), reads on scratch that turn no row and name nothing; NO src line changed. On 6a6963ec with keysend.ts of 7ed25e2f ("today"), rough.
# For each night of RUNS (<seed>.<the action's first tick>): three scratch tests, one process at a time:
#   a (zz.b6380.a, PL_AGES=28): the lift's own points at keysHandOver's END at the touch; c (zz.b6380.c): the probe on ticks first-1, first, +4, +8, +12;
#   d (zz.b6380.d = b drawn from keys_lost on): the tick-by-tick table.
cd /home/user/workspace/vr; D=/dev/shm/b6380; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6408-k TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6408-k ANOTHER PROCESS, stopped"; exit 1; }
for r in $RUNS; do s=${r%%.*}; t=${r##*.}
  for x in a c d; do
    [ "$(disk)" -lt 1450 ] && { st "B6408-k STOP: disk under 1,450"; break 2; }
    b=$(disk); L=$D/o2/low.$x.$s; echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
    t0=$(date +%s); git checkout -q --detach $C0; git show $H:$F > $F; cp $D/t/zz.b6380.$x.test.ts tests/
    PL_AGES=28 PL_TICKS=$((t-1)),$t,$((t+4)),$((t+8)),$((t+12)) PL_FORM=today PL_SEED=$s PL_TIER=rough timeout 600 npx vitest run tests/zz.b6380.$x.test.ts --project unit > $D/o2/t.$x.$s.log 2>&1; e=$?
    sed 's/\x1b\[[0-9;]*m//g' $D/o2/t.$x.$s.log | grep -o "[PS] rough seed $s form today: .*" > $D/o2/$x.seed$s.txt
    kill $W 2>/dev/null; rm -f tests/zz.b6380.$x.test.ts; git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial
    st "B6408-k $x.$s EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $D/o2/$x.seed$s.txt), disk before $b low $(cat $L)"
  done
done
st "B6408-k DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
