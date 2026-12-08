#!/bin/sh
cd /tmp/wt/bis || exit 9
O=/tmp/made3.log; : > $O
git checkout -q --detach 6f4220065e3bd7e6061edc53ce5fc89734e9e16f || { echo "CHECKOUT FAILED" >> $O; exit 8; }
echo "begin $(TZ=America/Boise date +%H:%M:%S) tip $(git rev-parse HEAD) status before: $(git status --short | wc -l)" >> $O
echo "== headtable check" >> $O; npx tsx src/scenes/men/headtable.tool.ts --check > /tmp/made3_ht.log 2>&1; rc=$?; echo "rc $rc" >> $O
if [ $rc -ne 0 ]; then echo "== headtable write" >> $O; npx tsx src/scenes/men/headtable.tool.ts >> /tmp/made3_ht.log 2>&1; echo "rc $?" >> $O; npx tsx src/scenes/men/headtable.tool.ts --check >> /tmp/made3_ht.log 2>&1; echo "check again rc $?" >> $O; fi
echo "== sal:headsteps" >> $O; npm run sal:headsteps > /tmp/made3_hs.log 2>&1; echo "rc $?" >> $O
echo "== sal:places" >> $O; FACES_BODY_DIR=public/assets/men FACES_HEAD_DIR=public/assets/men npm run sal:places > /tmp/made3_pl.log 2>&1; echo "rc $?" >> $O
echo "== sal:cap" >> $O; npm run sal:cap > /tmp/made3_cap.log 2>&1; echo "rc $?" >> $O
echo "== status after made files" >> $O; git status --short >> $O
echo "== record" >> $O; node tools/record-film-lab.mjs > /tmp/made3_rec.log 2>&1; echo "record rc $? at $(TZ=America/Boise date +%H:%M:%S)" >> $O
echo "== status" >> $O; git status --short >> $O
echo "MADE3 END $(TZ=America/Boise date +%H:%M:%S)" >> $O
