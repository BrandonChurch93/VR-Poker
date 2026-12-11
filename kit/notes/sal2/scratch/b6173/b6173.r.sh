#!/bin/bash
# B6173 (6): scratch reads of the keys' plan with a grip, family and carrying from the environment. Tree: the closed trial e78d7369 +
# keysend.ts of 7ed25e2f + the printing line of man.ts + a scratch keys.ts, working tree alone, put back after. One process at a time.
cd /home/user/workspace/vr; D=/dev/shm/b6173; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=e78d7369ac47d7aede049876718c546772dfd8b0; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; M=src/scenes/sal/built/man.ts; K=src/scenes/sal/built/keys.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
back() { rm -f tests/zz.b6166.g.test.ts; git checkout -q -- $F $M $K; git checkout -q agent/sal2-wrist-trial; }
[ -z "$(git status --short)" ] || { st "B6173-r TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; python3 /dev/shm/b6166/man.line.py || { back; st "B6173-r STOP: the line did not lay"; exit 1; }
cp $D/keys.scratch.ts $K; cp /dev/shm/b6166/zz.b6166.g.test.ts tests/; st "B6173-r START on $(git rev-parse HEAD) + scratch keys.ts, reads ${READS}"
for r in ${READS}; do fam=${r%%.*}; car=${r##*.}; mkdir -p $D/$r
 for t in ${TIERS:-rough film}; do for s in ${SEEDS:-3 7 11 12}; do
  [ "$(disk)" -lt 1450 ] && { st "B6173-r STOP: disk under 1,450"; break 3; }
  b=$(disk); echo $b > $D/$r/low.$t.$s; ( while :; do d=$(disk); [ "$d" -lt "$(cat $D/$r/low.$t.$s)" ] && echo $d > $D/$r/low.$t.$s; sleep 2; done ) & W=$!
  t0=$(date +%s); PL_GRIP_FAMILY=$fam PL_GRIP_CARRY=$car PL_SEED=$s PL_TIER=$t timeout 900 npx vitest run tests/zz.b6166.g.test.ts --project unit > $D/$r/l.$t.$s.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6173-r $r $t $s EXIT $e $(( $(date +%s) - t0 )) s disk before $b low $(cat $D/$r/low.$t.$s)"
  sed 's/\x1b\[[0-9;]*m//g' $D/$r/l.$t.$s.log | grep -o "L $t seed $s: .*" > $D/$r/l.$t.seed$s.txt
 done; done
done
back; st "B6173-r DONE tree $(git rev-parse --short=8 HEAD)"
