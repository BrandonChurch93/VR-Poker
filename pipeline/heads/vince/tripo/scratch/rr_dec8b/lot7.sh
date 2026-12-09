#!/usr/bin/env bash
# lot7.sh: the sheet by lot of two pairs (lead's B4447 (1)): the placed pair x and the pair f60 on the machine, both tiers, close and from the seat, a copy of F2's laugh at the left; drawn alone.
# Then, alone, the first mouth's VT67 film with his VT66 rough (his bytes as attached) with every row, for the lower teeth's count on my still (lead's B4447 (5)). Nothing may run beside it.
cd /home/user/workspace/VR-Poker
export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; N=vince_tripo_laugh_by_lot_two_pairs_set7_at13p3_at70; C8=$(git rev-parse HEAD | cut -c1-8); R=/tmp/vh/rr
date -u +%H:%M:%S > $R/lot7.t0; git status --porcelain > $R/lot7.status; rm -f $R/lot7.done $R/vt67.drawn
rm -rf $T/__pycache__ $T/scratch/__pycache__
LOT_SHEET_WORK=/dev/shm/vh/work2/$C8/lot bash $T/lot_sheet.sh /dev/shm/vh/g2 /home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs /tmp/vh/F2_laugh.png $R/out/$N.jpg $R/out/$N.record.json $R/keys/$N.key.json /dev/shm/vh/pairs/x /dev/shm/vh/pairs/f60 > $R/lot7.log 2>&1
echo $? > $R/lot7.done; date -u +%H:%M:%S >> $R/lot7.done
rm -rf /dev/shm/vh/pairs/vt67; mkdir -p /dev/shm/vh/pairs/vt67; cp /home/user/.perplexity/attachments/ef9db773c84d4ea29d2fdc0727abc59b/vince-head.film.glb /dev/shm/vh/pairs/vt67/; cp /dev/shm/vh/pairs/vt66/vince-head.rough.glb /dev/shm/vh/pairs/vt67/; sha256sum /dev/shm/vh/pairs/vt67/*.glb > $R/vt67.tool.log
bash $R/rows.sh vt67 $C8; git status --porcelain > $R/lot7.status.end; date -u +%H:%M:%S > $R/vt67.drawn
