#!/bin/sh
cd /tmp/wt/bis || exit 9
O=/tmp/made4.log; : > $O
git checkout -q --detach 2e5c5e22bc79992fa93eabe2304df6fa14ff3677 || { echo "CHECKOUT FAILED" >> $O; exit 8; }
echo "begin $(TZ=America/Boise date +%H:%M:%S) tip $(git rev-parse HEAD) status before: $(git status --short | wc -l)" >> $O
echo "== status after made files" >> $O; git status --short >> $O
echo "== record" >> $O; node tools/record-film-lab.mjs > /tmp/made4_rec.log 2>&1; echo "record rc $? at $(TZ=America/Boise date +%H:%M:%S)" >> $O
echo "== status" >> $O; git status --short >> $O
echo "MADE3 END $(TZ=America/Boise date +%H:%M:%S)" >> $O
