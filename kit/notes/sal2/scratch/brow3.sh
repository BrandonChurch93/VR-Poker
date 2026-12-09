#!/bin/bash
cd /home/user/workspace/vr
echo "START $(git rev-parse HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
for i in 1 2 3; do
  FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.b2611-brow-holes.browser --reporter=default --reporter=json --outputFile=/tmp/k/thirteen/brow3.$i.json > /tmp/k/thirteen/brow3.$i.out 2>&1
  echo "READ $i exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')"
  sleep 10
done
echo "EXIT"
