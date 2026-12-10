#!/bin/bash
# run.sh <tag>: the part probe, copied in, run, taken out again (B5942 (3))
cd /home/user/workspace/vr; D=/tmp/k/b5942; t=$1
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
disk() { df -m / | tail -1 | awk '{print $4}'; }
echo "START $(git rev-parse HEAD) status $(git status --short | wc -l) disk $(disk) $(now)" > $D/part.$t.state
cp $D/zz.bwpart.test.ts tests/zz.bwpart.test.ts
npx vitest run tests/zz.bwpart.test.ts --project unit > $D/part.$t.log 2>&1
echo "EXIT $? disk $(disk) $(now)" >> $D/part.$t.state
rm -f tests/zz.bwpart.test.ts
echo "DONE status $(git status --short | wc -l)" >> $D/part.$t.state
