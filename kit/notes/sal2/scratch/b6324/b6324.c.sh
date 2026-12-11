#!/bin/bash
# B6324 (4), scratch trial, the floor in keysHandOver (keys.ts alone); as b6314.b.sh, with the sums of every age (skin under the felt, in the rail band) after each rough run of the trial, and of today with SUMS=1.
# 6a6963ec, its two lists of nights set to $SEEDS, no other line changed; all five tests of the night and tier) on the TRIAL
# (5c91bd85 + keysend.ts of 7ed25e2f laid in the working tree alone) and on TODAY's join (6a6963ec + the same), one run at a time.
# After a rough rows run of the trial the scratch sums (zz.b6262.t.test.ts, each fourth age to 96) are run for the joint's place.
# The tree is put back after EACH run. One process at a time. RUNS: tsc | <form>.<tier>.<seed> (form: trial, today).
cd /home/user/workspace/vr; D=/dev/shm/b6324/t; O=/dev/shm/b6324/o; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a
C1=$(cat /dev/shm/b6324/trial.hash); K=tests/scene.sal.keys-part.test.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.b6262.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] || { st "B6324-c TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6324-c ANOTHER PROCESS, stopped"; exit 1; }
mkdir -p $O
for r in $RUNS; do
  [ "$(disk)" -lt 1450 ] && { st "B6324-c STOP: disk under 1,450"; break; }
  b=$(disk); L=$O/low.$r; echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
  t0=$(date +%s)
  if [ "$r" = tsc ]; then
    git checkout -q --detach $C1; timeout 600 npx tsc --noEmit > $O/tsc.log 2>&1; e=$?
    kill $W 2>/dev/null; back; st "B6324-c tsc on ${C1:0:8} EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"; continue
  fi
  f=${r%%.*}; x=${r#*.}; t=${x%%.*}; s=${x##*.}; C=$C0; [ "$f" = trial ] && C=$C1
  git checkout -q --detach $C; git show $H:$F > $F
  git show $C0:$K | sed -e "s/^const NIGHTS: readonly number\[\] = \[3, 7\];/const NIGHTS: readonly number[] = [$SEEDS];/" -e "s/^const MONEY_NIGHTS: readonly number\[\] = \[3, 7, 11, 12\];/const MONEY_NIGHTS: readonly number[] = [$SEEDS];/" > tests/zz.b6262.rows.test.ts
  timeout 1500 npx vitest run tests/zz.b6262.rows.test.ts --project unit -t "$t: night.first, seed $s:" > $O/rows.$r.log 2>&1; e1=$?
  sed 's/\x1b\[[0-9;]*m//g' $O/rows.$r.log | grep -E "KEYS' PART|^ *(✓|×) |Tests |AssertionError" > $O/r.$f.$t.seed$s.txt
  e2=-
  if [ "$t" = rough ] && { [ "$f" = trial ] || [ "${SUMS:-0}" = 1 ]; }; then
    cp $D/zz.b6262.t.test.ts tests/
    PL_FORM=$f PL_SEED=$s PL_TIER=$t timeout 600 npx vitest run tests/zz.b6262.t.test.ts --project unit > $O/t.$r.log 2>&1; e2=$?
    sed 's/\x1b\[[0-9;]*m//g' $O/t.$r.log | grep -o "T $t seed $s form $f: .*" > $O/h.$f.$t.seed$s.txt
  fi
  kill $W 2>/dev/null
  back; st "B6324-c $r on ${C:0:8} rows EXIT $e1 sums EXIT $e2, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"
done
st "B6324-c DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
