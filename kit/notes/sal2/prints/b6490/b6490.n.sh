#!/bin/bash
# B6429 (3): after the trial build (the collars kept over the keys' measure), each once, one process at a time, rough, logs under /dev/shm.
# RUNS tokens: tsc | p.<seed>.<the action's first tick> (the three scratch probes a, c, d of B6380/B6408 on the TRIAL + keysend.ts of 7ed25e2f)
#            | r.<seed> (my rows (a) to (j) by their own code: a working-tree copy of tests/scene.sal.keys-part.test.ts of 6a6963ec with its two
#              lists of nights set to the seed, no other line changed, on the TRIAL + the same keysend.ts)
#            | x.<when>.<file> (a test file not mine, whole, on TODAY's join (when=before) or the TRIAL (when=after), + the same keysend.ts)
cd /home/user/workspace/vr; D=/dev/shm/b6380; O=/dev/shm/b6490/o; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a
C1=$(cat /dev/shm/b6490/trial.hash); K=tests/scene.sal.keys-part.test.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] || { st "B6490-n TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6490-n ANOTHER PROCESS, stopped"; exit 1; }
echo "$C1" | grep -Eq '^[0-9a-f]{40}$' || { st "B6490-n NO TRIAL HASH, stopped"; exit 1; }
mkdir -p $O
for r in $RUNS; do
  [ "$(disk)" -lt 1500 ] && { st "B6490-n NO START (B6490 (6)): root under 1,500"; break; }
  b=$(disk); L=$O/low.$(echo $r | tr '/' '_'); echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
  t0=$(date +%s); k=${r%%.*}
  case $k in
  tsc) git checkout -q --detach $C1; timeout 900 npx tsc --noEmit > $O/tsc.log 2>&1; e=$?
       kill $W 2>/dev/null; back; st "B6490-n tsc on ${C1:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)";;
  p) x=${r#p.}; s=${x%%.*}; t=${x##*.}; ee=""
     for q in a c d; do
       git checkout -q --detach $C1; git show $H:$F > $F; cp $D/t/zz.b6380.$q.test.ts tests/
       PL_AGES=16,24,28,44,56 PL_TICKS=$((t-1)),$t,$((t+4)),$((t+8)),$((t+12)) PL_FORM=trial PL_SEED=$s PL_TIER=rough timeout 600 npx vitest run tests/zz.b6380.$q.test.ts --project unit > $O/t.$q.$s.log 2>&1; ee="$ee $?"
       sed 's/\x1b\[[0-9;]*m//g' $O/t.$q.$s.log | grep -o "[PS] rough seed $s form trial: .*" > $O/$q.seed$s.txt
       back
     done
     kill $W 2>/dev/null; st "B6490-n $r on ${C1:0:8} probes a c d EXIT$ee, $(( $(date +%s) - t0 )) s, lines $(cat $O/a.seed$s.txt $O/c.seed$s.txt $O/d.seed$s.txt | wc -l), disk before $b low $(cat $L)";;
  f) s=${r#f.}; git checkout -q --detach $C1; git show $H:$F > $F; cp $D/t/zz.b6474.f.test.ts tests/
     PL_L_YAW=2364 PL_L_RISE=2366 PL_FORM=trial2 PL_SEED=$s PL_TIER=rough timeout 600 npx vitest run tests/zz.b6474.f.test.ts --project unit > $O/t.f.$s.log 2>&1; e=$?
     sed 's/\x1b\[[0-9;]*m//g' $O/t.f.$s.log | grep -o "Z rough seed $s form trial2: .*" > $O/f.seed$s.txt
     kill $W 2>/dev/null; back; st "B6490-n $r on ${C1:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, lines $(wc -l < $O/f.seed$s.txt), disk before $b low $(cat $L)";;
  r) s=${r#r.}; git checkout -q --detach $C1; git show $H:$F > $F
     git show $C0:$K | sed -e "s/^const NIGHTS: readonly number\[\] = \[3, 7\];/const NIGHTS: readonly number[] = [$s];/" -e "s/^const MONEY_NIGHTS: readonly number\[\] = \[3, 7, 11, 12\];/const MONEY_NIGHTS: readonly number[] = [$s];/" > tests/zz.b6262.rows.test.ts
     timeout 1500 npx vitest run tests/zz.b6262.rows.test.ts --project unit -t "rough: night.first, seed $s:" > $O/rows.$s.log 2>&1; e=$?
     sed 's/\x1b\[[0-9;]*m//g' $O/rows.$s.log | grep -E "KEYS' PART|^ *(✓|×) |Tests |AssertionError" > $O/r.trial.rough.seed$s.txt
     kill $W 2>/dev/null; back; st "B6490-n $r on ${C1:0:8} rows EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)";;
  x) y=${r#x.}; w=${y%%.*}; f=${y#*.}; C=$C0; [ "$w" = after ] && C=$C1
     git checkout -q --detach $C; git show $H:$F > $F
     timeout 1500 npx vitest run tests/$f --project unit > $O/x.$w.$f.log 2>&1; e=$?
     sed 's/\x1b\[[0-9;]*m//g' $O/x.$w.$f.log | grep -E "^ *(✓|×|↓) |Tests |Test Files |AssertionError|Error:" > $O/x.$w.$f.txt
     kill $W 2>/dev/null; back; st "B6490-n $r on ${C:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, $(grep -E 'Tests ' $O/x.$w.$f.txt | head -1 | tr -s ' '), disk before $b low $(cat $L)";;
  esac
done
st "B6490-n DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
