# the one corner trial (letter k): line_back at the corners alone, upper too; its own rows; records kept outside the tree until the end
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
C=$(git rev-parse HEAD); C8=$(echo $C | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=$(pwd)/out/work/vince_tripo/$C8
J='{"backM": 0.009, "upperAtTheCornersAlone": true}'
rm -rf /tmp/vh/fl/sh/k /tmp/vh/fl/sh/kb
python3 -B $T/line_back.py /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/k $O/line_back.$C8.k.record.json "$J" > /tmp/vh/rr/k.apply.log 2>&1
python3 -B $T/line_back.py out/work/vince_tripo/404d780a/trial /tmp/vh/fl/sh/kb /tmp/vh/rr/kb.record.json "$J" > /tmp/vh/rr/kb.apply.log 2>&1
cp /tmp/vh/fl/sh/m3/fit_head.json /tmp/vh/fl/sh/k/
python3 -B $T/lip_band_row.py /tmp/vh/fl/sh/k $O/lip_band_row.$C8.k.record.json > /tmp/vh/rr/k.lbr.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/k_1
LIP_CREST_WORK=$W/lit_k bash $T/lip_crest_lit.sh /tmp/vh/join $DR /tmp/vh/fl/sh/k $O/lip_crest_lit.$C8.k.record.json > /tmp/vh/rr/k.lit.log 2>&1
python3 -B $T/outline_px.py out/work/vince_tripo/31cc6566/lit_m3 $W/lit_k $O/outline_px.$C8.k.record.json $C 0 '[[430,410,560,530],[690,410,790,530]]' > /tmp/vh/rr/k.out.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/k_2
REST_DIFF_WORK=$W/rest_k bash $T/rest_diff.sh /tmp/vh/join $DR /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/k $O/rest_diff.$C8.k.jpg $O/rest_diff.$C8.k.record.json > /tmp/vh/rr/k.rest.log 2>&1
rm -rf $T/__pycache__ $W/rest_k; touch /tmp/vh/rr/k_3
bash $T/lip_shade_row.sh /tmp/vh/join $DR /tmp/vh/fl/sh/kb /tmp/vh/fl/sh/k $O/lip_shade_row.$C8.k.record.json $O/lip_shade_row.$C8.k.jpg > /tmp/vh/rr/k.lsr.log 2>&1
rm -rf $T/__pycache__ $W/lip_shade_row; touch /tmp/vh/rr/k_4
FAR_FRAME_WORK=$W/far_k bash $T/far_frame.sh /tmp/vh/join /tmp/vh/fl/sh/k 2 3998 $O/far_frame.$C8.k.record.json $O/far_frame.$C8.k.jpg 768,461 > /tmp/vh/rr/k.far.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/k_5
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/fl/sh/k $O/behind_px.$C8.k.record.json > /tmp/vh/rr/k.bpx.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__ $W/behind_px; touch /tmp/vh/rr/k_6
