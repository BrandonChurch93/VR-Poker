cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
python3 -B $T/lip_band_row.py /tmp/vh/fl/sh/i $O/lip_band_row.95a22965.i.record.json > /tmp/vh/rr/lbr.log 2>&1
rm -rf $T/__pycache__
bash $T/lip_shade_row.sh /tmp/vh/join $DR out/work/vince_tripo/404d780a/trial /tmp/vh/fl/sh/i $O/lip_shade_row.95a22965.i.record.json $O/lip_shade_row.95a22965.i.jpg > /tmp/vh/rr/lsr.log 2>&1
rm -rf $T/__pycache__
touch /tmp/vh/rr/done_b
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/fl/sh/i $O/behind_px.95a22965.i.record.json > /tmp/vh/rr/bpx.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__
touch /tmp/vh/rr/done_c
