# ph.sh <letter> <phase>...   phases: gate far laugh rest stills shade behind. The pair stands at /dev/shm/vh/pairs/<letter> (made before).
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
L=$1; shift
BOX='[[557, 330, 577, 690]]'; INBAR='{"theSkinBeforeTheLine": 6.0}'
C=$(git rev-parse HEAD); C8=$(echo $C | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; WR=$(pwd)/out/work/vince_tripo/$C8; W=/dev/shm/vh/work2/$C8; mkdir -p $W
PR=${PAIR_AT:-/dev/shm/vh/pairs/$L}; GAME=${GAME:-/dev/shm/vh/g2}; GAMEC=$(git -C $GAME rev-parse HEAD); G8=$(echo $GAMEC | cut -c1-8)
CW=${C_WORK:-/dev/shm/vh/work2/lit_c}; SW=${S_WORK:-/dev/shm/vh/work2/lit_s}; SFX=${LAUGH_JAW:+.at$LAUGH_JAW}
for PH in "$@"; do case $PH in
gate)
 bash /tmp/vh/run_gate.sh $PR; cp /tmp/vh/gate.result /tmp/vh/gate.$L.rd57.result; cp /tmp/vh/gate.test.log /tmp/vh/gate.$L.rd57.test.log
 rg "^ FAIL " /tmp/vh/gate.$L.rd57.test.log | sort -u > /tmp/vh/$L.reds.txt
 if grep -q "^tsc 0" /tmp/vh/gate.$L.rd57.result && cmp -s /tmp/vh/$L.reds.txt /tmp/vh/five.txt; then echo five > /tmp/vh/rr/${L}_gate; else echo other > /tmp/vh/rr/${L}_gate; fi;;
far)
 FAR_FRAME_WORK=$W/far_$L bash $T/far_frame.sh $GAME $PR 2 3998 $O/far_frame.$C8.$L.on$G8.record.json $O/far_frame.$C8.$L.on$G8.jpg 768,461 > /tmp/vh/rr/$L.far.log 2>&1
 python3 -B $T/far_band_row.py $W/far_$L $PR $GAMEC $O/far_band_row.$C8.$L.on$G8.record.json > /tmp/vh/rr/$L.fbr.log 2>&1;;
laugh)
 if [ -n "$LAUGH_JAW" ]; then sed -i "671s/jawOpen: 0.50,/jawOpen: $LAUGH_JAW,/" $GAME/src/faces/live.ts; git -C $GAME diff -- src/faces/live.ts > /tmp/vh/rr/$L.livets.diff; fi
 python3 -B $T/lip_band_row.py $PR $O/lip_band_row.$C8.$L.on$G8.record.json > /tmp/vh/rr/$L.lbr.log 2>&1
 LIP_CREST_WORK=$W/lit_$L$SFX bash $T/lip_crest_lit.sh $GAME $DR $PR $O/lip_crest_lit.$C8.$L.on$G8$SFX.record.json > /tmp/vh/rr/$L.lit.log 2>&1
 python3 -B $T/upper_lip_row.py $W/lit_$L$SFX /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$L.on$G8$SFX.record.json > /tmp/vh/rr/$L.ulr.log 2>&1
 python3 -B $T/outline_px.py $CW $W/lit_$L$SFX $O/outline_px.$C8.$L.on$G8$SFX.record.json $C $(git status --porcelain | wc -l) "$BOX" "$INBAR" $SW > /tmp/vh/rr/$L.out.log 2>&1
 python3 -B $T/lip_edge_row.py $W/lit_$L$SFX /tmp/vh/F2_laugh.png $O/lip_edge_row.$C8.$L.on$G8$SFX.record.json > /tmp/vh/rr/$L.edge.log 2>&1
 python3 -B $T/lip_teeth_row.py $PR $O/lip_teeth_row.$C8.$L.on$G8.record.json > /tmp/vh/rr/$L.teeth.log 2>&1
 python3 -B $T/opening_row.py $W/lit_$L$SFX /tmp/vh/F2_laugh.png $O/opening_row.$C8.$L.on$G8$SFX.record.json > /tmp/vh/rr/$L.open.log 2>&1
 python3 -B $T/far_band_row.py $W/lit_$L$SFX $PR $GAMEC $O/far_band_row.$C8.$L.on$G8$SFX.laugh.record.json '[{"name": "theLaughsStill", "lit": "lit/vince_%s_cam_laugh.png", "paint": "paint/vince_%s_cam_laugh.png", "says": "the laugh'"'"'s still as lip_crest_lit.sh draws it (line C6.21, 60 ticks into the laugh that starts at tick 1,200; a blink of 0.057 stands in it)'"${LAUGH_JAW:+; the page lays jawOpen $LAUGH_JAW in his laugh for this still: one line of src/faces/live.ts changed in the scratch worktree alone}"'"}]' > /tmp/vh/rr/$L.lfbr.log 2>&1
 [ -z "$NOFLAT" ] && bash $T/flat_patch_row.sh $GAME $DR $PR $W/lit_$L$SFX /tmp/vh/F2_laugh.png $O/flat_patch_row.$C8.$L.on$G8$SFX.record.json > /tmp/vh/rr/$L.flat.log 2>&1
 git -C $GAME checkout -- src/faces/live.ts;;
litonly)
 if [ -n "$LAUGH_JAW" ]; then sed -i "671s/jawOpen: 0.50,/jawOpen: $LAUGH_JAW,/" $GAME/src/faces/live.ts; git -C $GAME diff -- src/faces/live.ts > /tmp/vh/rr/$L.livets.diff; fi
 LIP_CREST_WORK=$W/lit_$L$SFX bash $T/lip_crest_lit.sh $GAME $DR $PR $O/lip_crest_lit.$C8.$L.on$G8$SFX.record.json > /tmp/vh/rr/$L.lit.log 2>&1
 python3 -B $T/opening_row.py $W/lit_$L$SFX /tmp/vh/F2_laugh.png $O/opening_row.$C8.$L.on$G8$SFX.record.json > /tmp/vh/rr/$L.open.log 2>&1
 python3 -B $T/upper_lip_row.py $W/lit_$L$SFX /tmp/vh/F2_laugh.png $O/upper_lip_row.$C8.$L.on$G8$SFX.record.json > /tmp/vh/rr/$L.ulr.log 2>&1
 python3 -B $T/far_band_row.py $W/lit_$L$SFX $PR $GAMEC $O/far_band_row.$C8.$L.on$G8$SFX.laugh.record.json '[{"name": "theLaughsStill", "lit": "lit/vince_%s_cam_laugh.png", "paint": "paint/vince_%s_cam_laugh.png", "says": "the laugh'"'"'s still as lip_crest_lit.sh draws it (line C6.21, 60 ticks into the laugh that starts at tick 1,200; a blink of 0.057 stands in it)'"${LAUGH_JAW:+; the page lays jawOpen $LAUGH_JAW in his laugh for this still: one line of src/faces/live.ts changed in the scratch worktree alone}"'"}]' > /tmp/vh/rr/$L.lfbr.log 2>&1
 git -C $GAME checkout -- src/faces/live.ts;;
rest)
 REST_DIFF_WORK=$W/rest_$L bash $T/rest_diff.sh $GAME $DR /tmp/vh/fl/sh/m3 $PR $O/rest_diff.$C8.$L.on$G8.jpg $O/rest_diff.$C8.$L.on$G8.record.json > /tmp/vh/rr/$L.rest.log 2>&1; rm -rf $W/rest_$L;;
stills)
 BAND_STILLS_WORK=$W/stills_$L bash $T/band_stills.sh $GAME $PR $O/band_stills.$C8.$L.on$G8.record.json > /tmp/vh/rr/$L.stills.log 2>&1;;
shade)
 bash $T/lip_shade_row.sh $GAME $DR ${PR}b $PR $O/lip_shade_row.$C8.$L.on$G8.record.json $O/lip_shade_row.$C8.$L.on$G8.jpg > /tmp/vh/rr/$L.lsr.log 2>&1; rm -rf $WR/lip_shade_row $W/lip_shade_row;;
behind)
 bash $T/behind_px.sh $GAME $PR $O/behind_px.$C8.$L.on$G8.record.json > /tmp/vh/rr/$L.bpx.log 2>&1
 git -C $GAME checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb; rm -rf $WR/behind_px $W/behind_px;;
esac; rm -rf $T/__pycache__; touch /tmp/vh/rr/${L}_$PH; done
