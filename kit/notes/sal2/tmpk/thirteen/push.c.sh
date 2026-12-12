#!/bin/bash
cd /home/user/workspace/vr
echo "TREE $(git rev-parse HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')"
bash /tmp/k/thirteen/b446.sh
sleep 10
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run tests/scene.sal.collar.browser tests/scene.sal.collar-cap 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "Test Files|Tests  |Duration| × | ✓ .*tests/| ❯ .*tests/" | cut -c1-220
echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p')"
