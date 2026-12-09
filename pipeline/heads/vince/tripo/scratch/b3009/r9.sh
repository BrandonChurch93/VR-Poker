cd /home/user/workspace/VR-Poker
export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; M=/tmp/vh/mail158; W=$PWD/out/work/vince_tripo/4cf2d93c; D=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
python3 -B $T/corner_wall.py /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/h $M/corner_wall.4cf2d93c.h.record.json > /tmp/vh/b3009/r9cw.log 2>&1
LIP_CREST_WORK=$W/lit_h bash $T/lip_crest_lit.sh /tmp/vh/join $D /tmp/vh/fl/sh/h $M/lip_crest_lit.4cf2d93c.h.record.json > /tmp/vh/b3009/r9lit.log 2>&1
LINE_OR_RING_WORK=$W/lor_h bash $T/line_or_ring.sh /tmp/vh/join $D /tmp/vh/fl/sh/h $W/lit_h $M/line_or_ring.4cf2d93c.h.record.json > /tmp/vh/b3009/r9lor.log 2>&1
FAR_FRAME_WORK=$W/far_h bash $T/far_frame.sh /tmp/vh/join /tmp/vh/fl/sh/h 2 3998 $M/far_frame.4cf2d93c.h.record.json $M/far_frame.4cf2d93c.h.jpg 768,461 > /tmp/vh/b3009/r9far.log 2>&1
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/fl/sh/h $M/behind_px.4cf2d93c.h.record.json > /tmp/vh/b3009/r9aa.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__; echo done > /tmp/vh/b3009/done_r9
