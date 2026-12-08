# the upper lip's trial (letter u): upper_front on base c; its rows; records kept outside the tree until the end
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
C=$(git rev-parse HEAD); C8=$(echo $C | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=$(pwd)/out/work/vince_tripo/$C8
if [ "$1" = A ]; then
rm -rf /tmp/vh/fl/sh/u /tmp/vh/fl/sh/ub
python3 -B $T/upper_front.py /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/u $O/upper_front.$C8.u.record.json > /tmp/vh/rr/u.apply.log 2>&1
python3 -B $T/upper_front.py out/work/vince_tripo/404d780a/trial /tmp/vh/fl/sh/ub /tmp/vh/rr/ub.record.json > /tmp/vh/rr/ub.apply.log 2>&1
cp /tmp/vh/fl/sh/m3/fit_head.json /tmp/vh/fl/sh/u/
python3 -B $T/lip_band_row.py /tmp/vh/fl/sh/u $O/lip_band_row.$C8.u.record.json > /tmp/vh/rr/u.lbr.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/u_1
LIP_CREST_WORK=$W/lit_u bash $T/lip_crest_lit.sh /tmp/vh/join $DR /tmp/vh/fl/sh/u $O/lip_crest_lit.$C8.u.record.json > /tmp/vh/rr/u.lit.log 2>&1
python3 -B $T/upper_lip_row.py $W/lit_u /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.u.record.json > /tmp/vh/rr/u.ulr.log 2>&1
python3 -B $T/outline_px.py out/work/vince_tripo/31cc6566/lit_m3 $W/lit_u $O/outline_px.$C8.u.record.json $C 0 > /tmp/vh/rr/u.out.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/u_2
REST_DIFF_WORK=$W/rest_u bash $T/rest_diff.sh /tmp/vh/join $DR /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/u $O/rest_diff.$C8.u.jpg $O/rest_diff.$C8.u.record.json > /tmp/vh/rr/u.rest.log 2>&1
rm -rf $T/__pycache__ $W/rest_u; touch /tmp/vh/rr/u_3
else
bash $T/lip_shade_row.sh /tmp/vh/join $DR /tmp/vh/fl/sh/ub /tmp/vh/fl/sh/u $O/lip_shade_row.$C8.u.record.json $O/lip_shade_row.$C8.u.jpg > /tmp/vh/rr/u.lsr.log 2>&1
rm -rf $T/__pycache__ $W/lip_shade_row; touch /tmp/vh/rr/u_4
FAR_FRAME_WORK=$W/far_u bash $T/far_frame.sh /tmp/vh/join /tmp/vh/fl/sh/u 2 3998 $O/far_frame.$C8.u.record.json $O/far_frame.$C8.u.jpg 768,461 > /tmp/vh/rr/u.far.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/u_5
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/fl/sh/u $O/behind_px.$C8.u.record.json > /tmp/vh/rr/u.bpx.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__ $W/behind_px; touch /tmp/vh/rr/u_6
fi
