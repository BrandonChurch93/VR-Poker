#!/bin/bash
# B6173 (6): the roll's read. Forms: stands = 6a6963ec, flat = the closed trial e78d7369; each + keysend.ts of 7ed25e2f + the printing
# line of man.ts, working tree alone, put back after. One process at a time. No source changed by this script beyond those lays.
cd /home/user/workspace/vr; D=/dev/shm/b6173; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; M=src/scenes/sal/built/man.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6173-h TREE NOT EMPTY, stopped"; exit 1; }
for form in ${FORMS:-stands flat}; do
 C=6a6963ecfea45e8015421272cfe96a7a4118fc6a; [ $form = flat ] && C=e78d7369ac47d7aede049876718c546772dfd8b0; mkdir -p $D/h.$form
 git checkout -q --detach $C; git show $H:$F > $F; python3 /dev/shm/b6166/man.line.py || { git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial; st "B6173-h STOP: the line did not lay"; exit 1; }
 cp $D/zz.b6173.h.test.ts tests/; st "B6173-h START $form on $(git rev-parse HEAD)"
 for t in ${TIERS:-rough film}; do for s in ${SEEDS:-3 7 11 12}; do
  [ "$(disk)" -lt 1450 ] && { st "B6173-h STOP: disk under 1,450"; break 2; }
  b=$(disk); echo $b > $D/h.$form/low.$t.$s; ( while :; do d=$(disk); [ "$d" -lt "$(cat $D/h.$form/low.$t.$s)" ] && echo $d > $D/h.$form/low.$t.$s; sleep 2; done ) & W=$!
  PL_SEED=$s PL_TIER=$t timeout 900 npx vitest run tests/zz.b6173.h.test.ts --project unit > $D/h.$form/l.$t.$s.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6173-h $form $t $s EXIT $e disk before $b low $(cat $D/h.$form/low.$t.$s)"
  sed 's/\x1b\[[0-9;]*m//g' $D/h.$form/l.$t.$s.log | grep -o "L $t seed $s: .*" > $D/h.$form/l.$t.seed$s.txt
 done; done
 rm -f tests/zz.b6173.h.test.ts; git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial
done
st "B6173-h DONE tree $(git rev-parse --short=8 HEAD)"
