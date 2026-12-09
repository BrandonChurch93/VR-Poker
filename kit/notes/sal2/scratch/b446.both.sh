#!/bin/bash
cd /home/user/workspace/vr
echo "TIP $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
bash /tmp/k/twelve/b446.sh
git checkout -q --detach origin/agent/whole-game-inhand
echo "JOIN ALONE $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
bash /tmp/k/twelve/b446.sh
git checkout -q agent/sal2-cap-made-on-inhand
echo "BACK $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
