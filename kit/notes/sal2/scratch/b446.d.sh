#!/bin/bash
cd /home/user/workspace/vr
for c in b20320dcf780ecd7c5f53f2dfc5fd5593d55f1f8 0732fc79305b2525197e38b16d5c396040362079 8fddf2d6c58bd2103f27d310301300086180a3e7; do
  git checkout -q --detach $c
  echo "TREE $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
  bash /tmp/k/twelve/b446.sh
done
git checkout -q agent/sal2-collar-b1712-6-on-upper
echo "BACK $(git rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M %p')"
