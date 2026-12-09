#!/bin/bash
cd /home/user/workspace/vr
echo "START $(git rev-parse HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.b707-sip-look tests/scene.sal.lid-edge-and-glint tests/scene.sal.lip-rim tests/scene.sal.rough-lid-dots-and-crease tests/scene.sal.lid-rim.browser tests/scene.sal.b2611-brow-holes.browser tests/scene.sal.lower-lip-step.browser tests/scene.sal.b2617-laugh-eye-opening.browser --reporter=default --reporter=json --outputFile=/tmp/k/thirteen/eight.$1.json > /tmp/k/thirteen/eight.$1.out 2>&1
echo "EXIT $? $(TZ=America/Boise date '+%-I:%M:%S %p')"
