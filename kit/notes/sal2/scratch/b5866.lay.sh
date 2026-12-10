#!/bin/bash
cd /home/user/workspace/vr; D=/tmp/k/b5825
export FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men
now() { TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "START $(git rev-parse HEAD) status $(git status --short | wc -l) $(now)" > $D/lay.state
npx tsc --noEmit > $D/lay.tsc.log 2>&1; echo "TSC exit $? $(now)" >> $D/lay.state
npx vitest run tests/scene.sal.keys-part.test.ts tests/table.keysend.test.ts --project unit > $D/lay.tests.log 2>&1; echo "TESTS exit $? $(now)" >> $D/lay.state
KM_MODE=abs KABSN=0 KM_SEEDS=7,3,11,13 KM_TIERS=rough bash $D/away.sh lay; echo "NIGHTS $(now)" >> $D/lay.state
echo "DONE status $(git status --short | wc -l)" >> $D/lay.state
