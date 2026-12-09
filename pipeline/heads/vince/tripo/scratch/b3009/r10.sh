cd /home/user/workspace/VR-Poker
export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; M=/tmp/vh/mail159; C=62190004; W=$PWD/out/work/vince_tripo/$C; D=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs
NOW=$(git rev-parse HEAD); CH=$(git status --porcelain | wc -l)
python3 -B $T/line_back.py /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/i $M/line_back.$C.i.record.json > /tmp/vh/b3009/r10lb.log 2>&1
LIP_CREST_WORK=$W/lit_i bash $T/lip_crest_lit.sh /tmp/vh/join $D /tmp/vh/fl/sh/i $M/lip_crest_lit.$C.i.record.json > /tmp/vh/b3009/r10lit.log 2>&1
python3 -B $T/outline_px.py out/work/vince_tripo/31cc6566/lit_m3 $W/lit_i $M/outline_px.$C.i.record.json $NOW $CH > /tmp/vh/b3009/r10out.log 2>&1
FAR_FRAME_WORK=$W/far_i bash $T/far_frame.sh /tmp/vh/join /tmp/vh/fl/sh/i 2 3998 $M/far_frame.$C.i.record.json $M/far_frame.$C.i.jpg 768,461 > /tmp/vh/b3009/r10far.log 2>&1
REST_DIFF_WORK=$W/rest_i bash $T/rest_diff.sh /tmp/vh/join $D /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/i $M/rest_diff.$C.i.jpg $M/rest_diff.$C.i.record.json > /tmp/vh/b3009/r10rest.log 2>&1
LINE_OR_RING_WORK=$W/lor_i bash $T/line_or_ring.sh /tmp/vh/join $D /tmp/vh/fl/sh/i $W/lit_i $M/line_or_ring.$C.i.record.json > /tmp/vh/b3009/r10lor.log 2>&1
rm -rf $T/__pycache__; echo done > /tmp/vh/b3009/done_r10
