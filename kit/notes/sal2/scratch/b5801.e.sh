#!/bin/bash
# e.sh <tag>: B5801 (2): the ember probe on the tree as it stands, rough then film; the probe's file copied on, run alone, taken off
cd /home/user/workspace/vr; D=/tmp/k/b5801
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
: > $D/e.$1.state
for t in rough film; do
  cp $D/zz.ember.test.ts tests/zz.ember.test.ts
  echo "START $1 $t $(git rev-parse --short HEAD) $(now)" >> $D/e.$1.state
  OVER_TIER=$t OVER_TAG=$1.$t npx vitest run tests/zz.ember.test.ts --project unit > $D/e.$1.$t.log 2>&1
  echo "EXIT $? $1 $t $(now)" >> $D/e.$1.state
  rm -f tests/zz.ember.test.ts
done
echo "ALLDONE status $(git status --short | wc -l)" >> $D/e.$1.state
