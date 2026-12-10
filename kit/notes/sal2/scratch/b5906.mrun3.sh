#!/bin/bash
# B5906 (4): the chain taken up a second time. First the red browser file (b2701) alone on 45814ad0, then the own files not yet read on the build.
cd /home/user/workspace/vr; D=/tmp/k/b5906
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
BASE=45814ad022d5c2e2126e7e794cc35f14a1b822cb; BR_NAME=agent/sal2-keys-open-hand-trial
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
st() { echo "$* | status $(git status --short | wc -l) disk $(disk) $(now)" >> $D/m.state; }
floor() { [ "$(disk)" -lt 1200 ] && { st "STOP: disk under 1,200"; exit 1; }; }
tests() { sed 's/\x1b\[[0-9;]*m//g' $1 | grep -E '^ +Tests ' | tr -s ' '; }
base_run() { for f in "$@"; do floor; n=$(basename $f .test.ts); npx vitest run $f > $D/ob.$n.log 2>&1; e=$?; echo "$f exit $e |$(tests $D/ob.$n.log) | disk $(disk) $(now)" >> $D/m.own.base.txt; done; }
touch $D/m.own.base.txt
git checkout -q --detach $BASE; st "on 45814ad0 for tests/scene.sal.b2701-iris-lower-arc.browser.test.ts"
base_run tests/scene.sal.b2701-iris-lower-arc.browser.test.ts
git checkout -q $BR_NAME; st "back on the build $(git rev-parse --short=8 HEAD)"
U=$(ls tests/scene.sal.*.test.ts tests/world.sal.*.test.ts | grep -v "\.browser\.test\.ts$" | grep -v "tests/scene.sal.keys-part.test.ts")
BR=$(ls tests/scene.sal.*.browser.test.ts tests/world.sal.*.browser.test.ts)
for f in $U $BR; do
  grep -q "^$f exit" $D/m.own.txt && continue
  floor; n=$(basename $f .test.ts)
  npx vitest run $f > $D/o.$n.log 2>&1; e=$?
  echo "$f exit $e |$(tests $D/o.$n.log) | disk $(disk) $(now)" >> $D/m.own.txt
done
st "own files after: $(wc -l < $D/m.own.txt) read"
RED=$(grep -v " exit 0 " $D/m.own.txt | cut -d' ' -f1 | while read f; do grep -q "^$f exit" $D/m.own.base.txt || echo $f; done)
st "RED on the build among the own files: $(grep -vc ' exit 0 ' $D/m.own.txt); still to read on 45814ad0: $(echo $RED | wc -w)"
if [ -n "$RED" ]; then
  git checkout -q --detach $BASE; st "on 45814ad0 for the red files"
  base_run $RED
  git checkout -q $BR_NAME; st "back on the build"
fi
git checkout -q agent/sal2-wrist-trial; st "DONE $(git rev-parse --short=8 HEAD)"
