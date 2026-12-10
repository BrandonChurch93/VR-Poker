#!/bin/bash
cd /home/user/workspace/vr; D=/tmp/k/b5876
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
cp /tmp/k/keys/v4/zz.keysfind.test.ts tests/zz.keysfind.test.ts
KEYS_SEEDS=${1:-12,14,15,16,17,18,19,20} npx vitest run tests/zz.keysfind.test.ts --project unit > $D/find.log 2>&1; echo "FIND exit $?" >> $D/build.state
rm -f tests/zz.keysfind.test.ts
