#!/bin/bash
# B6070: the reads on the mended join: the mend's commit (first argument) + keysend.ts of 7ed25e2f in the working tree alone, put back after. No source changed by this script.
cd /home/user/workspace/vr; D=/tmp/k/b6070; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
C=$1; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
sum() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests' | head -1; }
low() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; return 0; }; return 1; }
[ -z "$(git status --short)" ] || { st "B6070 TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $C; git show $H:$F > $F
cp /tmp/k/b6052/zz.b6058.writtenlength.test.ts /tmp/k/b6052/zz.b6058.endhand.test.ts /tmp/k/b6042/zz.b6042.places.test.ts $D/zz.b6070.halves.test.ts tests/
st "B6070 START on $(git rev-parse HEAD), mended join"
npx tsc --noEmit > $D/tsc.log 2>&1; st "tsc EXIT $?"
for f in scene.sal.ended-pace men.squeeze scene.sal.plainchange; do low && break; b=$(disk); npx vitest run tests/$f.test.ts --project unit > $D/r.$f.log 2>&1; st "$f EXIT $? disk before $b | $(sum $D/r.$f.log)"; sed 's/\x1b\[[0-9;]*m//g' $D/r.$f.log | grep -E "✓|×|Tests |AssertionError|MEASURED" | cut -c1-400 > $D/rows.mended.$f.txt; done
for s in 3 7 11 12; do low && break; b=$(disk); WL_SEED=$s npx vitest run tests/zz.b6058.writtenlength.test.ts --project unit > $D/wl.$s.log 2>&1; st "wl $s EXIT $? disk before $b"; sed 's/\x1b\[[0-9;]*m//g' $D/wl.$s.log | grep -E "^WL |AssertionError|Tests |✓|×|FAIL" > $D/writtenlength.mended.seed$s.txt; done
for s in 3 7 11 12; do low && break; b=$(disk); HV_SEED=$s npx vitest run tests/zz.b6070.halves.test.ts --project unit > $D/hv.$s.log 2>&1; st "hv $s EXIT $? disk before $b"; sed 's/\x1b\[[0-9;]*m//g' $D/hv.$s.log | grep "^HV " > $D/halves.mended.seed$s.txt; done
for s in 3 7 11 12; do low && break; b=$(disk); EH_SEED=$s npx vitest run tests/zz.b6058.endhand.test.ts --project unit > $D/eh.$s.log 2>&1; st "eh $s EXIT $? disk before $b"; sed 's/\x1b\[[0-9;]*m//g' $D/eh.$s.log | grep "^EH " > $D/endhand.mended.seed$s.txt; done
for s in 3 7 11 12; do low && break; b=$(disk); PL_SEED=$s npx vitest run tests/zz.b6042.places.test.ts --project unit > $D/pl.$s.log 2>&1; st "places $s EXIT $? disk before $b"; sed 's/\x1b\[[0-9;]*m//g' $D/pl.$s.log | grep "^PL " > $D/places.join.seed$s.txt; done
low || { b=$(disk); npx vitest run tests/men.test.ts --project unit > $D/r.men.log 2>&1; st "men.test EXIT $? disk before $b | $(sum $D/r.men.log)"; sed 's/\x1b\[[0-9;]*m//g' $D/r.men.log | grep -E "✓|×|Tests |AssertionError" | cut -c1-400 > $D/rows.mended.men.txt; }
rm -f tests/zz.b6058.writtenlength.test.ts tests/zz.b6058.endhand.test.ts tests/zz.b6042.places.test.ts tests/zz.b6070.halves.test.ts; git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6070 DONE tree $(git rev-parse --short=8 HEAD)"
