#!/bin/bash
# B6075 (4)(c): every other scene.sal.* and world.sal.* file on the mended join, each alone; then each file whose exit was not 0 once more on the unmended join. No source changed by this script.
cd /home/user/workspace/vr; D=/tmp/k/b6075; S=/tmp/k/b6013/state
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
U=6a6963ecfea45e8015421272cfe96a7a4118fc6a; M=c2ad106d4afa3ddeb5f5bca7fb08d189ee14b201; H=7ed25e2f6b31c9922c2bebc44bd0feb8e4982fbb; F=src/scenes/table/keysend.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $S; }
plain() { sed 's/\x1b\[[0-9;]*m//g' $1; }
one() { # $1 join's name, $2 file
  local n=$(basename $2 .test.ts) b=$(disk) t0=$(date +%s) p=unit; grep -qx "$2" $D/browser.txt && p=browser
  timeout 2400 npx vitest run $2 --reporter=verbose > $D/l/$1.$n.log 2>&1; local e=$?
  echo "$2 | $p | exit $e | $(plain $D/l/$1.$n.log | grep -E '^ +Tests ' | tr -s ' ' | head -1) | $(( $(date +%s) - t0 )) s | disk $b to $(disk) | $(now)" >> $D/$1.rows.txt
  plain $D/l/$1.$n.log | grep -E "^ +(✓|×|↓) " | sed -E 's/ +[0-9]+ ?ms$//' | cut -c1-400 > $D/l/$1.$n.names.txt
  [ $e -ne 0 ] && echo "$2" >> $D/$1.red.txt
  return 0
}
[ -z "$(git status --short)" ] || { st "B6075c TREE NOT EMPTY, stopped"; exit 1; }
: > $D/mended.rows.txt; : > $D/mended.red.txt; : > $D/unmended.rows.txt; : > $D/unmended.red.txt
git checkout -q --detach $M; git show $H:$F > $F; st "B6075c START on $(git rev-parse HEAD), mended join"
for f in $(grep -vxFf $D/browser.txt $D/files.txt) $(grep -xFf $D/browser.txt $D/files.txt); do
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400 before $f"; break; }
  one mended $f
done
st "B6075c mended read ended: $(wc -l < $D/mended.rows.txt) files, $(wc -l < $D/mended.red.txt) with an exit not 0"
git checkout -q -- $F; git checkout -q --detach $U; git show $H:$F > $F; st "B6075c on $(git rev-parse HEAD), unmended join"
for f in $(cat $D/mended.red.txt); do
  [ "$(disk)" -lt 1400 ] && { st "STOP: disk under 1,400 before $f"; break; }
  one unmended $f
done
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial; st "B6075c DONE tree $(git rev-parse --short=8 HEAD)"
