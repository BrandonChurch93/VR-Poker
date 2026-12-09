#!/bin/bash
cd /home/user/workspace/vr
echo "COLLAR $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npx vitest run --project browser tests/scene.sal.collar.browser.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "MEASURED B1712\(6\)|MEASURED B3387|Tests |Test Files|Duration|×" | cut -c1-330
sleep 10
echo "TIP $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
bash /tmp/k/twelve/b446.sh
git checkout -q --detach 0732fc79305b2525197e38b16d5c396040362079
echo "BASE $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
bash /tmp/k/twelve/b446.sh
git checkout -q agent/sal2-head-nod-on-upper
echo "BACK $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
