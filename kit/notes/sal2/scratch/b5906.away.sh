#!/bin/bash
# sum.sh <tag> [env...]: the sum's probe, copied in, run, taken out again
cd /home/user/workspace/vr; D=/tmp/k/b5825; t=$1
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "START $(git rev-parse HEAD) status $(git status --short | wc -l) $(now)" > $D/away.$t.state
cp $D/zz.keysaway.test.ts tests/zz.keysaway.test.ts
npx vitest run tests/zz.keysaway.test.ts --project unit > $D/away.$t.log 2>&1
echo "EXIT $? $(now)" >> $D/away.$t.state
rm -f tests/zz.keysaway.test.ts
echo "DONE status $(git status --short | wc -l)" >> $D/away.$t.state
