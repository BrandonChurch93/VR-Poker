#!/bin/bash
# B6275 (4)(b), scratch, read-only print, no mend: row (i) by its own code (a working-tree copy of tests/scene.sal.keys-part.test.ts of
# 6a6963ec, its two lists of nights set to $SEEDS, no other line changed) on TODAY's join (6a6963ec + keysend.ts of 7ed25e2f laid in
# the working tree alone), one run at a time, rough first and then film. The tree is put back after EACH run. One process at a time.
# RUNS: <tier>.<seed>, or scan (PN_LIST: which seeds show keys_lost and the take; engine alone).
cd /home/user/workspace/vr; D=/dev/shm/b6262; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C0=6a6963ecfea45e8015421272cfe96a7a4118fc6a
K=tests/scene.sal.keys-part.test.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.b6262.*.ts; git checkout -q -- $F 2>/dev/null; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] || { st "B6275-i TREE NOT EMPTY, stopped"; exit 1; }
pgrep -f 'vitest|chrom|tsc --noEmit' > /dev/null && { st "B6275-i ANOTHER PROCESS, stopped"; exit 1; }
mkdir -p $D/i
for r in $RUNS; do
  [ "$(disk)" -lt 1450 ] && { st "B6275-i STOP: disk under 1,450"; break; }
  b=$(disk); L=$D/i/low.$r; echo $b > $L; ( while :; do d=$(disk); [ "$d" -lt "$(cat $L)" ] && echo $d > $L; sleep 2; done ) & W=$!
  git checkout -q --detach $C0; git show $H:$F > $F; t0=$(date +%s)
  if [ "$r" = scan ]; then
    cp $D/zz.b6262.n.test.ts tests/
    timeout 900 npx vitest run tests/zz.b6262.n.test.ts --project unit > $D/i/scan.log 2>&1; e=$?
    sed 's/\x1b\[[0-9;]*m//g' $D/i/scan.log | grep -o "N \(seed\|FOUND\).*" > $D/i/scan.txt
    kill $W 2>/dev/null; back; st "B6275-i scan EXIT $e, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"; continue
  fi
  t=${r%%.*}; s=${r##*.}
  git show $C0:$K | sed -e "s/^const NIGHTS: readonly number\[\] = \[3, 7\];/const NIGHTS: readonly number[] = [$SEEDS];/" -e "s/^const MONEY_NIGHTS: readonly number\[\] = \[3, 7, 11, 12\];/const MONEY_NIGHTS: readonly number[] = [$SEEDS];/" > tests/zz.b6262.rows.test.ts
  timeout 900 npx vitest run tests/zz.b6262.rows.test.ts --project unit -t "$t: night.first, seed $s: \\(i\\)" > $D/i/rows.$r.log 2>&1; e1=$?
  kill $W 2>/dev/null
  sed 's/\x1b\[[0-9;]*m//g' $D/i/rows.$r.log | grep -E "KEYS' PART|^ *(✓|×) |Tests |AssertionError" > $D/i/i.$t.seed$s.txt
  back; st "B6275-i $r on 6a6963ec row (i) EXIT $e1, $(( $(date +%s) - t0 )) s, disk before $b low $(cat $L)"
done
st "B6275-i DONE tree $(git rev-parse --short=8 HEAD) $(git rev-parse --abbrev-ref HEAD)"
