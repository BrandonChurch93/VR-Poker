#!/bin/sh
cd /tmp/wt/bis || exit 9
echo "begin $(TZ=America/Boise date +%H:%M:%S) tip $(git rev-parse HEAD)" > /tmp/rec_r.log
node tools/record-film-lab.mjs >> /tmp/rec_r.log 2>&1; echo "record rc $? at $(TZ=America/Boise date +%H:%M:%S)" >> /tmp/rec_r.log
git status --short >> /tmp/rec_r.log
