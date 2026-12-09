#!/bin/bash
cd /home/user/workspace/vr
echo "COLLAR $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project browser tests/scene.sal.collar.browser.test.ts 2>&1 | grep -E "MEASURED B1712\(6\)|MEASURED B3387|Tests |Test Files|Duration|×"
sleep 10
echo "TIP $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
bash /tmp/k/twelve/b446.sh
git checkout -q --detach 8fddf2d6c58bd2103f27d310301300086180a3e7
echo "JOIN ALONE $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
bash /tmp/k/twelve/b446.sh
git checkout -q agent/sal2-collar-b1712-6
echo "BACK $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
