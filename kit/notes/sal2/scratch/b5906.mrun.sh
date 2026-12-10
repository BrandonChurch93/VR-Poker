#!/bin/bash
# B5906 (4): the runs on the one build (tree on agent/sal2-keys-open-hand-trial). One run at a time.
cd /home/user/workspace/vr; D=/tmp/k/b5906; D5=/tmp/k/b5825
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
BUILD=$(git rev-parse HEAD); BASE=45814ad022d5c2e2126e7e794cc35f14a1b822cb
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/m.state; }
floor() { [ "$(disk)" -lt 1200 ] && { st "STOP: disk under 1,200"; exit 1; }; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
echo "START $BUILD" > $D/m.state; st start
npx tsc --noEmit > $D/m.tsc.log 2>&1; st "TSC exit $?"
st "keys-part whole before"; npx vitest run tests/scene.sal.keys-part.test.ts --project unit > $D/m.keyspart.log 2>&1; st "keys-part whole exit $? |$(tests $D/m.keyspart.log)"
st "probe before"; KM_MODE=abs KABSN=0 KM_SEEDS=7,3,11,13,12,14 KM_TIERS=rough,film bash $D5/away.sh m06; cp $D5/away.m06.log $D/m.away.log; st "probe after"
st "keysend before"; npx vitest run tests/table.keysend.test.ts > $D/m.keysend.log 2>&1; st "keysend exit $? |$(tests $D/m.keysend.log)"
: > $D/m.own.txt
U=$(ls tests/scene.sal.*.test.ts tests/world.sal.*.test.ts 2>/dev/null | grep -v "\.browser\.test\.ts$" | grep -v "tests/scene.sal.keys-part.test.ts")
BR=$(ls tests/scene.sal.*.browser.test.ts tests/world.sal.*.browser.test.ts 2>/dev/null)
st "own files before: $(echo $U | wc -w) unit (keys-part read above) and $(echo $BR | wc -w) browser"
for f in $U $BR; do
  floor; n=$(basename $f .test.ts)
  npx vitest run $f > $D/o.$n.log 2>&1; e=$?
  echo "$f exit $e |$(tests $D/o.$n.log) | disk $(disk) $(now)" >> $D/m.own.txt
done
st "own files after"
RED=$(grep -v " exit 0 " $D/m.own.txt | cut -d' ' -f1)
st "RED on the build among the own files: $(echo $RED | wc -w)"
if [ -n "$RED" ]; then
  git checkout -q --detach $BASE; : > $D/m.own.base.txt; st "on 45814ad0 for the red files"
  for f in $RED; do floor; n=$(basename $f .test.ts); npx vitest run $f > $D/ob.$n.log 2>&1; e=$?; echo "$f exit $e |$(tests $D/ob.$n.log) | disk $(disk) $(now)" >> $D/m.own.base.txt; done
  git checkout -q agent/sal2-keys-open-hand-trial; st "back on the build"
fi
git checkout -q agent/sal2-wrist-trial; st "DONE $(git rev-parse --short=8 HEAD)"
