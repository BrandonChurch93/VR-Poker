# pair $1: upper_front on base c with the numbers of $2 (and, if $3 is given, lip_inner with the numbers of $3 on top): made, the gate alone on it, its rows if the gate reads the five; the far frame's band first
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
L=$1; J=$2; J2=${3:-}
BOX='[[557, 330, 577, 690]]'; INBAR='{"theSkinBeforeTheLine": 6.0}'
C=$(git rev-parse HEAD); C8=$(echo $C | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; WR=$(pwd)/out/work/vince_tripo/$C8; W=/dev/shm/vh/work/$C8; mkdir -p $W /dev/shm/vh/pairs
PR=/dev/shm/vh/pairs/$L; rm -rf $PR ${PR}b ${PR}.pre ${PR}b.pre /tmp/vh/rr/${L}_*
if [ -z "$J2" ]; then
python3 -B $T/upper_front.py /tmp/vh/fl/sh/m3 $PR $O/upper_front.$C8.$L.record.json "$J" > /tmp/vh/rr/$L.pre.log 2>&1
python3 -B $T/upper_front.py out/work/vince_tripo/404d780a/trial ${PR}b /tmp/vh/rr/${L}b.record.json "$J" > /tmp/vh/rr/${L}b.apply.log 2>&1
else
python3 -B $T/upper_front.py /tmp/vh/fl/sh/m3 ${PR}.pre $O/upper_front.$C8.$L.record.json "$J" > /tmp/vh/rr/$L.pre.log 2>&1
python3 -B $T/upper_front.py out/work/vince_tripo/404d780a/trial ${PR}b.pre /tmp/vh/rr/${L}b.record.json "$J" > /tmp/vh/rr/${L}b.apply.log 2>&1
python3 -B $T/lip_inner.py ${PR}.pre $PR $O/lip_inner.$C8.$L.record.json "$J2" >> /tmp/vh/rr/$L.pre.log 2>&1
python3 -B $T/lip_inner.py ${PR}b.pre ${PR}b /tmp/vh/rr/${L}b2.record.json "$J2" >> /tmp/vh/rr/${L}b.apply.log 2>&1
rm -rf ${PR}.pre ${PR}b.pre
fi
cp /tmp/vh/fl/sh/m3/fit_head.json $PR/; rm -rf $T/__pycache__
git hash-object $PR/vince-head.film.glb $PR/vince-head.rough.glb > /tmp/vh/rr/$L.gated.blobs
[ -n "$MAKE_ONLY" ] && exit 0
bash /tmp/vh/run_gate.sh $PR; cp /tmp/vh/gate.result /tmp/vh/gate.$L.rd57.result; cp /tmp/vh/gate.test.log /tmp/vh/gate.$L.rd57.test.log
rg "^ FAIL " /tmp/vh/gate.$L.rd57.test.log | sort -u > /tmp/vh/$L.reds.txt
if grep -q "^tsc 0" /tmp/vh/gate.$L.rd57.result && cmp -s /tmp/vh/$L.reds.txt /tmp/vh/five.txt; then echo five > /tmp/vh/rr/${L}_gate; else echo other > /tmp/vh/rr/${L}_gate; fi
if [ "$(cat /tmp/vh/rr/${L}_gate)" = five ] || [ -n "$ROWS_ANYWAY" ]; then
FAR_FRAME_WORK=$W/far_$L bash $T/far_frame.sh /tmp/vh/join $PR 2 3998 $O/far_frame.$C8.$L.record.json $O/far_frame.$C8.$L.jpg 768,461 > /tmp/vh/rr/$L.far.log 2>&1
python3 -B $T/far_band_row.py $W/far_$L $PR b09bcdfe52a3adfe6f39c46996284419596c6aed $O/far_band_row.$C8.$L.record.json > /tmp/vh/rr/$L.fbr.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/${L}_1
python3 -B $T/lip_band_row.py $PR $O/lip_band_row.$C8.$L.record.json > /tmp/vh/rr/$L.lbr.log 2>&1
if [ -n "$LAUGH_JAW" ]; then sed -i "671s/jawOpen: 0.50,/jawOpen: $LAUGH_JAW,/" /tmp/vh/join/src/faces/live.ts; git -C /tmp/vh/join diff --stat -- src/faces/live.ts > /tmp/vh/rr/$L.livets.diff; git -C /tmp/vh/join diff -- src/faces/live.ts >> /tmp/vh/rr/$L.livets.diff; fi
LIP_CREST_WORK=$W/lit_$L bash $T/lip_crest_lit.sh /tmp/vh/join $DR $PR $O/lip_crest_lit.$C8.$L.record.json > /tmp/vh/rr/$L.lit.log 2>&1
python3 -B $T/upper_lip_row.py $W/lit_$L /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$L.record.json > /tmp/vh/rr/$L.ulr.log 2>&1
python3 -B $T/outline_px.py out/work/vince_tripo/31cc6566/lit_m3 $W/lit_$L $O/outline_px.$C8.$L.record.json $C $(git status --porcelain | wc -l) "$BOX" "$INBAR" /dev/shm/vh/work/a623004f/lit_s > /tmp/vh/rr/$L.out.log 2>&1
python3 -B $T/lip_edge_row.py $W/lit_$L /tmp/vh/F2_laugh.png $O/lip_edge_row.$C8.$L.record.json > /tmp/vh/rr/$L.edge.log 2>&1
python3 -B $T/lip_teeth_row.py $PR $O/lip_teeth_row.$C8.$L.record.json > /tmp/vh/rr/$L.teeth.log 2>&1
python3 -B $T/opening_row.py $W/lit_$L /tmp/vh/F2_laugh.png $O/opening_row.$C8.$L.record.json > /tmp/vh/rr/$L.open.log 2>&1
bash $T/flat_patch_row.sh /tmp/vh/join $DR $PR $W/lit_$L /tmp/vh/F2_laugh.png $O/flat_patch_row.$C8.$L.record.json > /tmp/vh/rr/$L.flat.log 2>&1
git -C /tmp/vh/join checkout -- src/faces/live.ts
rm -rf $T/__pycache__; touch /tmp/vh/rr/${L}_2
REST_DIFF_WORK=$W/rest_$L bash $T/rest_diff.sh /tmp/vh/join $DR /tmp/vh/fl/sh/m3 $PR $O/rest_diff.$C8.$L.jpg $O/rest_diff.$C8.$L.record.json > /tmp/vh/rr/$L.rest.log 2>&1
rm -rf $T/__pycache__ $W/rest_$L; touch /tmp/vh/rr/${L}_3
if [ -z "$SHORT" ]; then
bash $T/lip_shade_row.sh /tmp/vh/join $DR ${PR}b $PR $O/lip_shade_row.$C8.$L.record.json $O/lip_shade_row.$C8.$L.jpg > /tmp/vh/rr/$L.lsr.log 2>&1
rm -rf $T/__pycache__ $WR/lip_shade_row $W/lip_shade_row; touch /tmp/vh/rr/${L}_4
bash $T/behind_px.sh /tmp/vh/join $PR $O/behind_px.$C8.$L.record.json > /tmp/vh/rr/$L.bpx.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__ $WR/behind_px $W/behind_px; touch /tmp/vh/rr/${L}_6
fi
fi
touch /tmp/vh/rr/${L}_7
