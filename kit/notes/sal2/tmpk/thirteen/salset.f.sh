#!/bin/bash
cd /home/user/workspace/vr
echo "START $(git rev-parse HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal. tests/world.sal. --reporter=default --reporter=json --outputFile=/tmp/k/thirteen/salset.fold1.json > /tmp/k/thirteen/salset.fold1.out 2>&1
echo "SETEXIT $? $(TZ=America/Boise date '+%-I:%M:%S %p')"
sleep 10
bash /tmp/k/thirteen/b446.sh
echo "EXIT $(TZ=America/Boise date '+%-I:%M:%S %p')"
