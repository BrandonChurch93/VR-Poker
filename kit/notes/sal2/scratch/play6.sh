#!/bin/bash
# B3521 (2): hands.playthrough alone, three times on each tree, turn about
cd /home/user/workspace/vr
for i in 1 2 3; do
  for c in 1c1636fb52a1cdc6b2af362e03d946cd79989cf8 0732fc79305b2525197e38b16d5c396040362079; do
    git checkout -q --detach $c
    echo -n "$(git rev-parse --short HEAD) run $i $(TZ=America/Boise date '+%-I:%M %p'): "
    npx vitest run --project unit tests/hands.playthrough.test.ts 2>&1 | sed 's/\x1b\[[0-9;]*m//g' | grep -E "Tests  |Duration" | tr '\n' ' '; echo
  done
done
git checkout -q agent/sal2-head-nod-on-upper
echo "BACK $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
