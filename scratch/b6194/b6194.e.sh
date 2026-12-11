#!/bin/bash
# B6194 (4): the elbow's side read. The join as it stands (6a6963ec + keysend.ts of 7ed25e2f) + three printing hooks in man.ts,
# working tree alone, put back after. One process at a time.
cd /home/user/workspace/vr; D=/dev/shm/b6194; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; M=src/scenes/sal/built/man.ts; C=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6194-e TREE NOT EMPTY, stopped"; exit 1; }
mkdir -p $D/e
git checkout -q --detach $C; git show $H:$F > $F; python3 $D/man.hooks.py || { git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial; st "B6194-e STOP: the hooks did not lay"; exit 1; }
cp $D/zz.b6194.e.test.ts tests/; st "B6194-e START on $(git rev-parse HEAD)"
for r in ${RUNS:-rough.3 rough.7 rough.11 rough.12 film.7}; do t=${r%%.*}; s=${r##*.}
  [ "$(disk)" -lt 1450 ] && { st "B6194-e STOP: disk under 1,450"; break; }
  b=$(disk); echo $b > $D/e/low.$t.$s; ( while :; do d=$(disk); [ "$d" -lt "$(cat $D/e/low.$t.$s)" ] && echo $d > $D/e/low.$t.$s; sleep 2; done ) & W=$!
  PL_SEED=$s PL_TIER=$t timeout 900 npx vitest run tests/zz.b6194.e.test.ts --project unit > $D/e/e.$t.$s.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6194-e $t $s EXIT $e disk before $b low $(cat $D/e/low.$t.$s)"
  sed 's/\x1b\[[0-9;]*m//g' $D/e/e.$t.$s.log | grep -o "E $t seed $s: .*" > $D/e/e.$t.seed$s.txt
done
rm -f tests/zz.b6194.e.test.ts; git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial
st "B6194-e DONE tree $(git rev-parse --short=8 HEAD)"
