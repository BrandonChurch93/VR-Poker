#!/usr/bin/env bash
# ns.sh: a print for the chin's line: the placed pair's laugh still with the lamps' shadows off (laugh_noshadow.sh), drawn alone after pair x's gate, and chin_line_row.py read on it
# (the paint is the still's own of 9f7ed275/lit_wk: the same pair, the same eye). Then the diagonal's trial may start (fw.go).
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
until [ -e /tmp/vh/rr/gj.done ]; do sleep 5; done
T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; C8=$(git rev-parse HEAD | cut -c1-8); W=/dev/shm/vh/work2/$C8/ns_wk
DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
date -u +%H:%M:%S > /tmp/vh/rr/ns.t0; git status --porcelain > /tmp/vh/rr/ns.status; mkdir -p $W
bash $T/laugh_noshadow.sh /dev/shm/vh/g2 $DR /dev/shm/vh/pairs/wk $W $O/laugh_noshadow.$C8.wk.onf4a01da7.record.json > /tmp/vh/rr/ns.draw.log 2>&1; echo "noshadow exit $?" > /tmp/vh/rr/ns.lit
ln -sfn /dev/shm/vh/work2/9f7ed275/lit_wk/paint $W/paint
python3 -B $T/chin_line_row.py $W /tmp/vh/F2_laugh.png $O/chin_line_row.$C8.wk_noshadow.onf4a01da7.record.json > /tmp/vh/rr/ns.chin.log 2>&1; echo "chin_line_row exit $?" >> /tmp/vh/rr/ns.lit
python3 -B $T/lower_lip_row.py $W /tmp/vh/F2_laugh.png $O/lower_lip_row.$C8.wk_noshadow.onf4a01da7.record.json > /tmp/vh/rr/ns.llr.log 2>&1; echo "lower_lip_row exit $?" >> /tmp/vh/rr/ns.lit
rm -rf $T/__pycache__ $T/scratch/__pycache__; git -C /dev/shm/vh/g2 status --porcelain > /tmp/vh/rr/ns.g2.status; git status --porcelain > /tmp/vh/rr/ns.status.end; date -u +%H:%M:%S > /tmp/vh/rr/ns.done
touch /tmp/vh/rr/fw.go
