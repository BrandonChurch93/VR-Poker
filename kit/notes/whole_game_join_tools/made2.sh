#!/bin/sh
sh /tmp/made_r.sh
cd /tmp/wt/bis || exit 9
O=/tmp/made_r.log
echo "== sal:headsteps" >> $O; npm run sal:headsteps > /tmp/made2_hs.log 2>&1; echo "rc $?" >> $O
echo "== sal:cap" >> $O; npm run sal:cap > /tmp/made2_cap.log 2>&1; echo "rc $?" >> $O
echo "== glassnight check" >> $O; npm run men:glassnight -- --check > /tmp/made2_gn.log 2>&1; echo "rc $?" >> $O
echo "== status 2" >> $O; git status --short >> $O; git status --short > /tmp/made_r.status
echo "MADE2 END $(TZ=America/Boise date +%H:%M:%S)" >> $O
