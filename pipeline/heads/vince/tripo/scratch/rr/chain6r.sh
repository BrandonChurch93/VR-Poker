# an upper lip trial (letter $1): upper_front on base c with the numbers of $3; its rows ($2 = A first rows, B the rest); records kept outside the tree until the end
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
L=$1; J=${3:-{\}}
C=$(git rev-parse HEAD); C8=$(echo $C | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; WR=$(pwd)/out/work/vince_tripo/$C8; W=/dev/shm/vh/work/$C8; mkdir -p $W
if [ "$2" = A ]; then
rm -rf /tmp/vh/fl/sh/$L /tmp/vh/fl/sh/${L}b
python3 -B $T/upper_front.py /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/$L $O/upper_front.$C8.$L.record.json "$J" > /tmp/vh/rr/$L.apply.log 2>&1
python3 -B $T/upper_front.py out/work/vince_tripo/404d780a/trial /tmp/vh/fl/sh/${L}b /tmp/vh/rr/${L}b.record.json "$J" > /tmp/vh/rr/${L}b.apply.log 2>&1
cp /tmp/vh/fl/sh/m3/fit_head.json /tmp/vh/fl/sh/$L/
python3 -B $T/lip_band_row.py /tmp/vh/fl/sh/$L $O/lip_band_row.$C8.$L.record.json > /tmp/vh/rr/$L.lbr.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/${L}_1
LIP_CREST_WORK=$W/lit_$L bash $T/lip_crest_lit.sh /tmp/vh/join $DR /tmp/vh/fl/sh/$L $O/lip_crest_lit.$C8.$L.record.json > /tmp/vh/rr/$L.lit.log 2>&1
python3 -B $T/upper_lip_row.py $W/lit_$L /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$L.record.json > /tmp/vh/rr/$L.ulr.log 2>&1
python3 -B $T/outline_px.py out/work/vince_tripo/31cc6566/lit_m3 $W/lit_$L $O/outline_px.$C8.$L.record.json $C $(git status --porcelain | wc -l) "${BOX:-[]}" ${INBAR:+"$INBAR"} > /tmp/vh/rr/$L.out.log 2>&1
python3 -B $T/lip_edge_row.py $W/lit_$L /tmp/vh/F2_laugh.png $O/lip_edge_row.$C8.$L.record.json > /tmp/vh/rr/$L.edge.log 2>&1
python3 -B $T/lip_teeth_row.py /tmp/vh/fl/sh/$L $O/lip_teeth_row.$C8.$L.record.json > /tmp/vh/rr/$L.teeth.log 2>&1
python3 -B $T/opening_row.py $W/lit_$L /tmp/vh/F2_laugh.png $O/opening_row.$C8.$L.record.json > /tmp/vh/rr/$L.open.log 2>&1
bash $T/flat_patch_row.sh /tmp/vh/join $DR /tmp/vh/fl/sh/$L $W/lit_$L /tmp/vh/F2_laugh.png $O/flat_patch_row.$C8.$L.record.json > /tmp/vh/rr/$L.flat.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/${L}_2
REST_DIFF_WORK=$W/rest_$L bash $T/rest_diff.sh /tmp/vh/join $DR /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/$L $O/rest_diff.$C8.$L.jpg $O/rest_diff.$C8.$L.record.json > /tmp/vh/rr/$L.rest.log 2>&1
rm -rf $T/__pycache__ $W/rest_$L; touch /tmp/vh/rr/${L}_3
else
bash $T/lip_shade_row.sh /tmp/vh/join $DR /tmp/vh/fl/sh/${L}b /tmp/vh/fl/sh/$L $O/lip_shade_row.$C8.$L.record.json $O/lip_shade_row.$C8.$L.jpg > /tmp/vh/rr/$L.lsr.log 2>&1
rm -rf $T/__pycache__ $WR/lip_shade_row $W/lip_shade_row; touch /tmp/vh/rr/${L}_4
FAR_FRAME_WORK=$W/far_$L bash $T/far_frame.sh /tmp/vh/join /tmp/vh/fl/sh/$L 2 3998 $O/far_frame.$C8.$L.record.json $O/far_frame.$C8.$L.jpg 768,461 > /tmp/vh/rr/$L.far.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/${L}_5
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/fl/sh/$L $O/behind_px.$C8.$L.record.json > /tmp/vh/rr/$L.bpx.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__ $WR/behind_px $W/behind_px; touch /tmp/vh/rr/${L}_6
fi
