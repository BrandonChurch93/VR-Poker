#!/bin/bash
# run.sh <tag>: the by-parts probe, copied in, run, taken out again (B5950 (4b)); the tree as it stands
cd /home/user/workspace/vr; D=/tmp/k/b5950; t=$1
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
echo "START $(git rev-parse HEAD) status $(git status --short | wc -l) disk $(disk) $(now)" > $D/parts.$t.state
cp $D/zz.bwparts.test.ts tests/zz.bwparts.test.ts
npx vitest run tests/zz.bwparts.test.ts --project unit > $D/parts.$t.log 2>&1
echo "EXIT $? disk $(disk) $(now)" >> $D/parts.$t.state
rm -f tests/zz.bwparts.test.ts
echo "DONE status $(git status --short | wc -l)" >> $D/parts.$t.state
