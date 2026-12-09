# the wall's trial that leaves the top line's points (letter j), its own rows first; records kept outside the tree until the end
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
C8=$(git rev-parse HEAD | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=$(pwd)/out/work/vince_tripo/$C8
J='{"wallSlope": 1.0, "wallFallMostM": 0.005, "wallFullM": 0.006, "wallDeepM": 0.012, "wallLeaves": "theTopLine", "wallLeavesWithinM": 0.0005}'
rm -rf /tmp/vh/fl/sh/j /tmp/vh/fl/sh/jb
python3 -B $T/lip_band_apply.py out/work/vince_tripo/767622c2/pair /tmp/vh/fl/sh/jb $O/lip_band_apply.$C8.j.record.json "$J" > /tmp/vh/rr/j.apply.log 2>&1
python3 -B $T/lip_shade.py /tmp/vh/fl/sh/jb /tmp/vh/fl/sh/j $O/lip_shade.$C8.j.record.json > /tmp/vh/rr/j.shade.log 2>&1
cp out/work/vince_tripo/767622c2/pair/fit_head.json /tmp/vh/fl/sh/j/
python3 -B $T/lip_band_row.py /tmp/vh/fl/sh/j $O/lip_band_row.$C8.j.record.json > /tmp/vh/rr/j.lbr.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/j_1
LIP_CREST_WORK=$W/lit_j bash $T/lip_crest_lit.sh /tmp/vh/join $DR /tmp/vh/fl/sh/j $O/lip_crest_lit.$C8.j.record.json > /tmp/vh/rr/j.lit.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/j_2
bash $T/lip_shade_row.sh /tmp/vh/join $DR /tmp/vh/fl/sh/jb /tmp/vh/fl/sh/j $O/lip_shade_row.$C8.j.record.json $O/lip_shade_row.$C8.j.jpg > /tmp/vh/rr/j.lsr.log 2>&1
rm -rf $T/__pycache__ $W/lip_shade_row; touch /tmp/vh/rr/j_3
REST_DIFF_WORK=$W/rest_j bash $T/rest_diff.sh /tmp/vh/join $DR /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/j $O/rest_diff.$C8.j.jpg $O/rest_diff.$C8.j.record.json > /tmp/vh/rr/j.rest.log 2>&1
rm -rf $T/__pycache__ $W/rest_j; touch /tmp/vh/rr/j_4
FAR_FRAME_WORK=$W/far_j bash $T/far_frame.sh /tmp/vh/join /tmp/vh/fl/sh/j 2 3998 $O/far_frame.$C8.j.record.json $O/far_frame.$C8.j.jpg 768,461 > /tmp/vh/rr/j.far.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/j_5
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/fl/sh/j $O/behind_px.$C8.j.record.json > /tmp/vh/rr/j.bpx.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__ $W/behind_px; touch /tmp/vh/rr/j_6
