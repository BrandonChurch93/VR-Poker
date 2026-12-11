#!/bin/bash
# B6144 (3): the print of row (k) on the join as it stands (6a6963ec + keysend.ts of 7ed25e2f in the working tree alone, put back
# after), nights 3, 7, 11, 12, rough then film. One process at a time. The scratch test is copied into tests/ and taken out again.
cd /home/user/workspace/vr; D=/dev/shm/b6144; mkdir -p $D/k; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=6a6963ecfea45e8015421272cfe96a7a4118fc6a; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6144-k TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; cp $D/zz.b6144.k.test.ts tests/; st "B6144-k START on $(git rev-parse HEAD), unmended join"
for t in ${TIERS:-rough film}; do for s in ${SEEDS:-3 7 11 12}; do
  [ "$(disk)" -lt 1450 ] && { st "B6144-k STOP: disk under 1,450"; break 2; }
  b=$(disk); PL_SEED=$s PL_TIER=$t npx vitest run tests/zz.b6144.k.test.ts --project unit > $D/k/k.$t.$s.log 2>&1; st "B6144-k $t $s EXIT $? disk before $b"
  sed 's/\x1b\[[0-9;]*m//g' $D/k/k.$t.$s.log | grep -o "K $t seed $s: .*" > $D/k/k.$t.seed$s.txt
done; done
rm -f tests/zz.b6144.k.test.ts; git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6144-k DONE tree $(git rev-parse --short=8 HEAD)"
