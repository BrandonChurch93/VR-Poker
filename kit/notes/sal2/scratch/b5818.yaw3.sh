#!/bin/bash
# sum.sh <tag> [env...]: the sum's probe, copied in, run, taken out again
cd /home/user/workspace/vr; D=/tmp/k/b5818; t=$1
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "START $(git rev-parse HEAD) status $(git status --short | wc -l) $(now)" > $D/yaw3.$t.state
cp $D/zz.keysyaw3.test.ts tests/zz.keysyaw3.test.ts
npx vitest run tests/zz.keysyaw3.test.ts --project unit > $D/yaw3.$t.log 2>&1
echo "EXIT $? $(now)" >> $D/yaw3.$t.state
rm -f tests/zz.keysyaw3.test.ts
echo "DONE status $(git status --short | wc -l)" >> $D/yaw3.$t.state
