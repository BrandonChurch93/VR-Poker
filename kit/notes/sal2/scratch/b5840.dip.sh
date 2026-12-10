#!/bin/bash
# sum.sh <tag> [env...]: the sum's probe, copied in, run, taken out again
cd /home/user/workspace/vr; D=/tmp/k/b5825; t=$1
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "START $(git rev-parse HEAD) status $(git status --short | wc -l) $(now)" > $D/dip.$t.state
cp $D/zz.keysdip.test.ts tests/zz.keysdip.test.ts
npx vitest run tests/zz.keysdip.test.ts --project unit > $D/dip.$t.log 2>&1
echo "EXIT $? $(now)" >> $D/dip.$t.state
rm -f tests/zz.keysdip.test.ts
echo "DONE status $(git status --short | wc -l)" >> $D/dip.$t.state
