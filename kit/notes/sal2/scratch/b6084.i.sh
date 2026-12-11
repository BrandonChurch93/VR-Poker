#!/bin/bash
# B6084 (2): row (i) on night 7, alone, twice more on the mended join. No source changed by this script.
cd /home/user/workspace/vr; D=/tmp/k/b6084; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
M=c2ad106d4afa3ddeb5f5bca7fb08d189ee14b201; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
plain() { sed 's/\x1b\[[0-9;]*m//g' $1; }
[ -z "$(git status --short)" ] || { st "B6084i TREE NOT EMPTY, stopped"; exit 1; }
git checkout -q --detach $M; git show $H:$F > $F; st "B6084i START on $(git rev-parse HEAD), mended join"
for r in 2 3; do
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400"; break; }
  b=$(disk); npx vitest run tests/scene.sal.keys-part.test.ts --project unit --reporter=verbose -t "seed 7: \(i\)" > $D/i.$r.log 2>&1; e=$?
  st "row (i) night 7, reading $r EXIT $e disk before $b | $(plain $D/i.$r.log | grep -E '^ +Tests ' | tr -s ' ' | head -1)"
  plain $D/i.$r.log | grep -E "^ +(✓|×) " | sed -E 's/ +[0-9]+ ?ms$//' | cut -c1-400 > $D/i.$r.names.txt
  plain $D/i.$r.log | grep -E "^KEYS' PART" > $D/i.$r.prints.txt
done
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6084i DONE tree $(git rev-parse --short=8 HEAD)"
