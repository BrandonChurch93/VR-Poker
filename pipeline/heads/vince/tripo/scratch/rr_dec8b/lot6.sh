#!/usr/bin/env bash
# lot6.sh: the sheet by lot of three kinds (lead's B4193 (3)): the placed pair as it stands, the same lit with the laugh's own normals, and on film the third kind with tangents as well. Both looks are made from the clean commit, then the sheet is drawn alone.
cd /home/user/workspace/VR-Poker
export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; N=vince_tripo_laugh_by_lot_three_kinds_set6_at13p3_at70; C8=$(git rev-parse HEAD | cut -c1-8)
date -u +%H:%M:%S > /tmp/vh/rr/lot6.t0; git status --porcelain > /tmp/vh/rr/lot6.status
rm -rf /dev/shm/vh/pairs/nl6 /dev/shm/vh/pairs/nlt
python3 -B $T/scratch/laugh_normals_look.py /dev/shm/vh/pairs/u $T/scratch/dark_line.onf4a01da7.json /dev/shm/vh/pairs/nl6 > /tmp/vh/rr/lot6.tool.log 2>&1 || { echo "tool failed" > /tmp/vh/rr/lot6.done; exit 1; }
python3 -B $T/scratch/laugh_tangents_look.py /dev/shm/vh/pairs/nl6 /dev/shm/vh/pairs/u $T/scratch/dark_line.onf4a01da7.json /dev/shm/vh/pairs/nlt >> /tmp/vh/rr/lot6.tool.log 2>&1 || { echo "tool failed" > /tmp/vh/rr/lot6.done; exit 1; }
cp /dev/shm/vh/pairs/u/fit_head.json /dev/shm/vh/pairs/nl6/; cp /dev/shm/vh/pairs/u/fit_head.json /dev/shm/vh/pairs/nlt/
rm -rf $T/__pycache__ $T/scratch/__pycache__
LOT_SHEET_WORK=/dev/shm/vh/work2/$C8/lot bash $T/lot_sheet.sh /dev/shm/vh/g2 /home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs /tmp/vh/F2_laugh.png /tmp/vh/rr/out/$N.jpg /tmp/vh/rr/out/$N.record.json /tmp/vh/rr/keys/$N.key.json /dev/shm/vh/pairs/u /dev/shm/vh/pairs/nl6 /dev/shm/vh/pairs/nlt > /tmp/vh/rr/lot6.log 2>&1
echo $? > /tmp/vh/rr/lot6.done; date -u +%H:%M:%S >> /tmp/vh/rr/lot6.done; git status --porcelain > /tmp/vh/rr/lot6.status.end
