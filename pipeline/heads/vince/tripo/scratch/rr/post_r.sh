cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; C8=$(git rev-parse HEAD | cut -c1-8); DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
for L in m3:c q:q s:s r:r; do python3 -B $T/lip_teeth_row.py /tmp/vh/fl/sh/${L%%:*} $O/lip_teeth_row.$C8.${L##*:}.record.json > /tmp/vh/rr/${L##*:}.teeth2.log 2>&1; done
bash $T/flat_patch_row.sh /tmp/vh/join $DR /tmp/vh/fl/sh/s /dev/shm/vh/work/a623004f/lit_s /tmp/vh/F2_laugh.png $O/flat_patch_row.$C8.s.record.json > /tmp/vh/rr/s.flat.log 2>&1
python3 -B $T/opening_row.py /dev/shm/vh/work/a623004f/lit_s /tmp/vh/F2_laugh.png $O/opening_row.$C8.s.record.json > /tmp/vh/rr/s.open.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/after_s
