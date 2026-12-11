#!/bin/bash
# B6220 (3): the arm's skin against the table's drawn rail and slab, and the seat's eye. The join as it stands (6a6963ec + keysend.ts
# of 7ed25e2f), working tree alone, put back after. No hook, no pose changed. One process at a time. Logs in /dev/shm alone.
cd /home/user/workspace/vr; D=/dev/shm/b6220; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; C=6a6963ecfea45e8015421272cfe96a7a4118fc6a
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6220-s TREE NOT EMPTY, stopped"; exit 1; }
mkdir -p $D/s
git checkout -q --detach $C; git show $H:$F > $F
cp $D/zz.b6220.s.test.ts tests/; st "B6220-s START on $(git rev-parse HEAD)"
for r in ${RUNS:-rough.3 rough.7 rough.11 rough.12 film.7}; do t=${r%%.*}; s=${r##*.}
  [ "$(disk)" -lt 1450 ] && { st "B6220-s STOP: disk under 1,450"; break; }
  b=$(disk); echo $b > $D/s/low.$t.$s; ( while :; do d=$(disk); [ "$d" -lt "$(cat $D/s/low.$t.$s)" ] && echo $d > $D/s/low.$t.$s; sleep 2; done ) & W=$!
  PL_SEED=$s PL_TIER=$t timeout 900 npx vitest run tests/zz.b6220.s.test.ts --project unit > $D/s/s.$t.$s.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6220-s $t $s EXIT $e disk before $b low $(cat $D/s/low.$t.$s)"
  sed 's/\x1b\[[0-9;]*m//g' $D/s/s.$t.$s.log | grep -o "S $t seed $s: .*" > $D/s/s.$t.seed$s.txt
done
rm -f tests/zz.b6220.s.test.ts; git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial
st "B6220-s DONE tree $(git rev-parse --short=8 HEAD)"
