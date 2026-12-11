#!/bin/bash
# B6070, default of the 11:58 PM mail: men.test.ts and the whole keys-part file on the unmended join, then the whole keys-part file on the mended join. No source changed by this script.
cd /home/user/workspace/vr; D=/tmp/k/b6070/whole; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
U=6a6963ecfea45e8015421272cfe96a7a4118fc6a; M=c2ad106d4afa3ddeb5f5bca7fb08d189ee14b201; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
sum() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests' | head -1; }
low() { [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; return 0; }; return 1; }
rows() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E "^KEYS' PART" > $2; sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E "^ +(✓|×|↓) |^ +Tests|^ (FAIL|✓|×) " | cut -c1-300 > $3; }
[ -z "$(git status --short)" ] || { st "B6070b TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $U; git show $H:$F > $F; st "B6070b START on $(git rev-parse HEAD), unmended join"
low || { b=$(disk); npx vitest run tests/men.test.ts --project unit > $D/men.unmended.log 2>&1; st "men.test unmended EXIT $? disk before $b | $(sum $D/men.unmended.log)"; sed 's/\x1b\[[0-9;]*m//g' $D/men.unmended.log | grep -E "✓|×|Tests |AssertionError" | cut -c1-400 > $D/rows.unmended.men.txt; }
low || { b=$(disk); npx vitest run tests/scene.sal.keys-part.test.ts --project unit --reporter=verbose > $D/kp.unmended.log 2>&1; st "keys-part unmended EXIT $? disk before $b | $(sum $D/kp.unmended.log)"; rows $D/kp.unmended.log $D/keyspart.unmended.prints.txt $D/keyspart.unmended.rows.txt; }
git checkout -q -- $F; git checkout -q --detach $M; git show $H:$F > $F; st "B6070b on $(git rev-parse HEAD), mended join"
low || { b=$(disk); npx vitest run tests/scene.sal.keys-part.test.ts --project unit --reporter=verbose > $D/kp.mended.log 2>&1; st "keys-part mended EXIT $? disk before $b | $(sum $D/kp.mended.log)"; rows $D/kp.mended.log $D/keyspart.mended.prints.txt $D/keyspart.mended.rows.txt; }
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6070b DONE tree $(git rev-parse --short=8 HEAD)"
