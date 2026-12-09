#!/bin/bash
cd /home/user/workspace/vr
for h in be55fc0bcfcd2a04026481039d47e52fb6da1de8 c70989236a5b4ec4378df2211b2017188307f71c; do
  git checkout -q --detach $h || { echo "checkout $h failed"; exit 1; }
  n=${h:0:8}
  echo "START $(git rev-parse HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
  FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.lid-edge-and-glint tests/scene.sal.lip-rim tests/scene.sal.rough-lid-dots-and-crease tests/scene.sal.b2611-brow-holes.browser tests/scene.sal.lower-lip-step.browser tests/scene.sal.b2617-laugh-eye-opening.browser --reporter=default --reporter=json --outputFile=/tmp/k/thirteen/six.$n.json > /tmp/k/thirteen/six.$n.out 2>&1
  echo "END $n $? $(TZ=America/Boise date '+%-I:%M:%S %p')"
  sleep 10
done
echo "EXIT $(TZ=America/Boise date '+%-I:%M:%S %p')"
