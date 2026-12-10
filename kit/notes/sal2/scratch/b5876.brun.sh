#!/bin/bash
cd /home/user/workspace/vr; D=/tmp/k/b5876; D5=/tmp/k/b5825
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/build.state; }
echo "START $(git rev-parse HEAD)" > $D/build.state; st start
npx tsc --noEmit > $D/b.tsc.log 2>&1; st "TSC exit $?"
bash $D/find.sh 12,14,15,16,17,18,19,20; st find
NEW=$(sed 's/\x1b\[[0-9;]*m//g' $D/find.log | grep "^KEYSFIND" | grep "keys_lost" | sed 's/^KEYSFIND seed \([0-9]*\):.*/\1/' | head -2 | paste -sd,)
st "THE TWO NIGHTS NOT READ, named before any row is read on them: $NEW"
[ -z "$NEW" ] && NEW=12
S="7,3,11,13,$NEW"
ABS=$(echo $S | tr ',' '\n' | sed 's/$/:-35.9:-465.7/' | paste -sd,)
st "more2 before"; KM_SEEDS=$S KM_MODE=cards KM_PAIRS=0:0 KM_ABS=$ABS bash $D5/more2.sh b76; cp $D5/more2.b76.log $D/b.places.log; st "more2 after"
st "away before"; KM_MODE=abs KABSN=0 KM_SEEDS=$S KM_TIERS=rough,film bash $D5/away.sh b76; cp $D5/away.b76.log $D/b.away.log; st "away after"
st "keys-part c,f,g before"; npx vitest run tests/scene.sal.keys-part.test.ts --project unit -t "no tick shows the keys moving|\(f\) no bone" > $D/b.keyspart.log 2>&1; st "keys-part c,f,g exit $?"
# (B4) the table's own files, each alone
: > $D/b.table.txt
FIRST="tests/table.keysend.test.ts tests/table.layout.test.ts tests/table.namedplace.test.ts tests/table.freeplace.test.ts tests/table.refusedkeys.test.ts tests/table.handsteps.test.ts"
REST=$(ls tests/table.*.test.ts | grep -v browser | grep -v -F -f <(echo $FIRST | tr ' ' '\n'))
BR=$(ls tests/table.*.browser.test.ts)
st "table files before"
for f in $FIRST $REST $BR; do
  n=$(basename $f .test.ts)
  npx vitest run $f > $D/t.$n.log 2>&1; e=$?
  echo "$f exit $e | $(sed 's/\x1b\[[0-9;]*m//g' $D/t.$n.log | grep -E '^ +Tests ' | tr -s ' ') | disk $(disk) $(now)" >> $D/b.table.txt
done
st "table files after"
RED=$(grep -v "exit 0 " $D/b.table.txt | cut -d' ' -f1)
st "RED on the build: $(echo $RED | wc -w) files"
if [ -n "$RED" ]; then
  B=$(git rev-parse HEAD); git checkout -q --detach 8c675a5888c601e8617d6b9acb5fde34d10e7dfa; : > $D/b.table.base.txt; st "on the lay for the red files"
  for f in $RED; do n=$(basename $f .test.ts); npx vitest run $f > $D/tb.$n.log 2>&1; e=$?; echo "$f exit $e | $(sed 's/\x1b\[[0-9;]*m//g' $D/tb.$n.log | grep -E '^ +Tests ' | tr -s ' ') | disk $(disk) $(now)" >> $D/b.table.base.txt; done
  git checkout -q --detach $B; st "back on the build"
fi
st "keys-part h,i before"; npx vitest run tests/scene.sal.keys-part.test.ts --project unit -t "\(h\) the joint|\(i\) on no tick" > $D/b.keyspart2.log 2>&1; st "keys-part h,i exit $?"
git checkout -q agent/sal2-wrist-trial; st "DONE $(git rev-parse --short=8 HEAD)"
