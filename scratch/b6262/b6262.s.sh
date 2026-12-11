#!/bin/bash
# B6262 (3)(4), scratch: rows (f), (g), (h), (i), (j) by their own tests (a copy of tests/scene.sal.keys-part.test.ts of 6a6963ec in the
# working tree alone, its two lists of nights set to $SEEDS, no other line changed) and the scratch sums zz.b6262.t.test.ts, one run at a
# time, on today's form (6a6963ec) and the trial's (the hash in $D/trial.hash), each with keysend.ts of 7ed25e2f laid in the working
# tree alone. The tree is put back to the branch of record after EACH run and its status printed. One process at a time.
# RUNS: <form>.<tier>.<seed> with form today|trial, or "scan" (which seeds after 12 show keys_lost; engine alone).
cd /home/user/workspace/vr; D=/dev/shm/b6262; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a; C1=$(cat $D/trial.hash)
K=tests/scene.sal.keys-part.test.ts; SEEDS=${SEEDS:-3, 7, 11, 12}
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.b6262.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] || { st "B6262-t TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6262-t ANOTHER PROCESS, stopped"; exit 1; }
[[ $C1 =~ ^[0-9a-f]{40}$ ]] || { st "B6262-t no trial hash, stopped"; exit 1; }
mkdir -p $D/o
for r in $RUNS; do
  [ "$(disk)" -lt 1450 ] && { st "B6262-t STOP: disk under 1,450"; break; }
  b=$(disk); L=$D/o/low.$r; echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
  if [ "$r" = scan ]; then
    git checkout -q --detach $C0; git show $H:$F > $F; cp $D/zz.b6262.n.test.ts tests/
    timeout 900 npx vitest run tests/zz.b6262.n.test.ts --project unit > $D/o/scan.log 2>&1; e=$?
    sed 's/\x1b\[[0-9;]*m//g' $D/o/scan.log | grep -o "N .*" > $D/o/scan.txt
    kill $W 2>/dev/null; back; st "B6262-t scan EXIT $e disk before $b low $(cat $L)"; continue
  fi
  form=${r%%.*}; x=${r#*.}; t=${x%%.*}; s=${x##*.}; C=$C0; [ "$form" = trial ] && C=$C1
  git checkout -q --detach $C; git show $H:$F > $F
  if [ "$form" = trial ] && [ ! -f $D/o/tsc.exit ]; then timeout 900 npx tsc --noEmit > $D/o/tsc.log 2>&1; echo $? > $D/o/tsc.exit; st "B6262-t tsc on $(git rev-parse --short=8 HEAD) + keysend.ts laid EXIT $(cat $D/o/tsc.exit)"; fi
  git show $C0:$K | sed -e "s/^const NIGHTS: readonly number\[\] = \[3, 7\];/const NIGHTS: readonly number[] = [$SEEDS];/" -e "s/^const MONEY_NIGHTS: readonly number\[\] = \[3, 7, 11, 12\];/const MONEY_NIGHTS: readonly number[] = [$SEEDS];/" > tests/zz.b6262.rows.test.ts
  cp $D/zz.b6262.t.test.ts tests/
  h=$(git rev-parse --short=8 HEAD); t0=$(date +%s)
  e1=skipped; [ "${ROWS:-1}" = 1 ] && { timeout 900 npx vitest run tests/zz.b6262.rows.test.ts --project unit -t "$t: night.first, seed $s: \\((f|j|h|i)\\)" > $D/o/rows.$r.log 2>&1; e1=$?; }
  PL_FORM=$form PL_SEED=$s PL_TIER=$t timeout 900 npx vitest run tests/zz.b6262.t.test.ts --project unit > $D/o/t.$r.log 2>&1; e2=$?
  kill $W 2>/dev/null
  { [ "${ROWS:-1}" = 1 ] && sed 's/\x1b\[[0-9;]*m//g' $D/o/rows.$r.log | grep -E "KEYS' PART|^ *(✓|×) |Tests |AssertionError" ; sed 's/\x1b\[[0-9;]*m//g' $D/o/t.$r.log | grep -o "T $t seed $s form $form: \(ROWS\|SUM\).*"; } > $D/o/r${ROWS:-1}.$form.$t.seed$s.txt
  back; st "B6262-t $r on $h rows EXIT $e1 sums EXIT $e2, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"
done
st "B6262-t DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
