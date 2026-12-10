#!/bin/bash
# rest.sh: B5801 (2) on the scratch build: the three files that hold the tip's limits (E4, E5), each alone; then the 4,620 cuts
# on rough and film (E7 second half, E8). One at a time, unit project; no draw.
cd /home/user/workspace/vr; D=/tmp/k/b5801
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "HEAD $(git rev-parse HEAD) $(now)" > $D/rest.state
for f in actions-props all-clips smoke-track; do
  echo "START $f $(now)" >> $D/rest.state
  npx vitest run tests/scene.sal.$f.test.ts --project unit --reporter=default --reporter=json --outputFile=$D/row.$f.json > $D/row.$f.log 2>&1
  echo "EXIT $? $f $(now)" >> $D/rest.state
done
for t in rough film; do
  cp /tmp/k/b5760f/zz.posf.test.ts tests/zz.posf.test.ts
  echo "START posf $t $(now)" >> $D/rest.state
  OVER_TIER=$t OVER_TAG=em.$t npx vitest run tests/zz.posf.test.ts --project unit > $D/posf.$t.log 2>&1
  echo "EXIT $? posf $t $(now)" >> $D/rest.state
  rm -f tests/zz.posf.test.ts
done
echo "ALLDONE status $(git status --short | wc -l) $(now)" >> $D/rest.state
