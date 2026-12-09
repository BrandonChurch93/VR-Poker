#!/usr/bin/env bash
cd /home/user/workspace/VR-Poker
export PYTHONDONTWRITEBYTECODE=1
N=vince_tripo_laugh_by_lot_three_pairs_set5_at13p3_at70; C8=$(git rev-parse HEAD | cut -c1-8)
date -u +%H:%M:%S > /tmp/vh/rr/lot5.t0; git status --porcelain > /tmp/vh/rr/lot5.status
LOT_SHEET_WORK=/dev/shm/vh/work2/$C8/lot bash pipeline/heads/vince/tripo/lot_sheet.sh /dev/shm/vh/g2 /home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs /tmp/vh/F2_laugh.png /tmp/vh/rr/out/$N.jpg /tmp/vh/rr/out/$N.record.json /tmp/vh/rr/keys/$N.key.json /dev/shm/vh/pairs/u /dev/shm/vh/pairs/wk /dev/shm/vh/pairs/wb > /tmp/vh/rr/lot5.log 2>&1
echo $? > /tmp/vh/rr/lot5.done; date -u +%H:%M:%S >> /tmp/vh/rr/lot5.done
