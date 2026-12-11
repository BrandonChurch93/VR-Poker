#!/bin/bash
# B6166 (3): the hold before and after the lift, on the join as it stands (6a6963ec + keysend.ts of 7ed25e2f + ONE printing line of
# man.ts, all three in the working tree alone, put back after). Nights 3, 7, 11, 12, rough then film. One process at a time.
cd /home/user/workspace/vr; D=/dev/shm/b6166; mkdir -p $D/l; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=6a6963ecfea45e8015421272cfe96a7a4118fc6a; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts; M=src/scenes/sal/built/man.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
[ -z "$(git status --short)" ] || { st "B6166-l TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F; python3 $D/man.line.py || { git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial; st "B6166-l STOP: the line did not lay"; exit 1; }
git diff --stat -- $M | tail -1 > $D/l/man.diffstat.txt; git diff -- $M > $D/man.print.patch
cp $D/zz.b6166.l.test.ts tests/; st "B6166-l START on $(git rev-parse HEAD), unmended join + one printing line"
for t in ${TIERS:-rough film}; do for s in ${SEEDS:-3 7 11 12}; do
  [ "$(disk)" -lt 1450 ] && { st "B6166-l STOP: disk under 1,450"; break 2; }
  b=$(disk); echo $b > $D/l/low.$t.$s; ( while :; do d=$(disk); [ "$d" -lt "$(cat $D/l/low.$t.$s)" ] && echo $d > $D/l/low.$t.$s; sleep 2; done ) & W=$!
  PL_SEED=$s PL_TIER=$t npx vitest run tests/zz.b6166.l.test.ts --project unit > $D/l/l.$t.$s.log 2>&1; e=$?; kill $W 2>/dev/null
  st "B6166-l $t $s EXIT $e disk before $b low $(cat $D/l/low.$t.$s)"
  sed 's/\x1b\[[0-9;]*m//g' $D/l/l.$t.$s.log | grep -o "L $t seed $s: .*" > $D/l/l.$t.seed$s.txt
done; done
rm -f tests/zz.b6166.l.test.ts; git checkout -q -- $F $M; git checkout -q agent/sal2-wrist-trial; st "B6166-l DONE tree $(git rev-parse --short=8 HEAD)"
