#!/bin/bash
cd /home/user/workspace/vr
echo "START $(git rev-parse HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal. tests/world.sal. --reporter=default --reporter=json --outputFile=/tmp/k/thirteen/salset.merge27hs.json > /tmp/k/thirteen/salset.merge27hs.out 2>&1
echo "EXIT $? $(TZ=America/Boise date '+%-I:%M:%S %p')"
