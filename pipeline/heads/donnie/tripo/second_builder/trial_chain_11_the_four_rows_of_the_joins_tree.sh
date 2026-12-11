#!/bin/bash
# trial_chain_11_the_four_rows_of_the_joins_tree.sh STEPS (second builder; B6330 (2), Dec 11: "a read-only chain for the four of
# the join's tree (2 on the neck step, 2 on the dark line at the join)"). A chain for
# trial_pair_in_a_private_copy_of_the_folder_2.sh. THIS IS THE NECK STEP that the chains before it left out, and the dark line's
# row beside it; it reads the ROUGH that lies in the folder (inside the view: the COPY) through the join's own mouth fit.
# THE TREE OF THE JOIN: /tmp/w/j3 at 0743e0b4. The folder's two records name the tree 01402be4, which is gone from this machine;
# the readings here say 0743e0b4 in their own records. No src line of any tree is changed.
# STEPS, comma separated, in order:
#   neck    neck_rows_on_the_join.py --tree /tmp/w/j3, the folder's tool as it stands: it puts the folder's raw rough through the
#           tree's own fit (pipeline/mouth of the tree), lays the fitted file in the tree as public/assets/men/donnie-head.rough.glb
#           for the run of the tree's own tests/scene.donnie.mouth-neck.test.ts (-t rough), puts the tree's file back (git
#           checkout of that one path) and writes neck_px_in_the_mouth_on_the_join.json (inside the view: into the COPY). The
#           tree must be clean before and after; the chain says how many files differ there after.
#   stills  two stills of FITTED_ROUGH (the same rough through the same fit, made before; its sha256 is said and is held
#           against the neck step's own fitted file in the step line) at the laugh's peak from the seat, 26.3 handed to
#           setCamera, 1600x900, gl then ss, by second_builder/ring_still_root_named_at_every_hook.mjs on the page's tree
#           /tmp/w/j2, one browser at a time; the disk is printed before each and none is drawn under 2,000 MB.
#   traces  trace_box.py of the box 700,515,885,615 on each still (no browser).
#   line    line_px_by_part_row.py --tree /tmp/w/j3 --fitted FITTED_ROUGH, the folder's tool as it stands: writes
#           line_px_on_the_join_by_part.json (inside the view: into the COPY).
# Each step says its exit in /tmp/rr/chain11.log.txt. It judges nothing; a reading of a trial pair lies in the copy alone and is
# landed by no one. A read on a scratch file calls nothing MET and places nothing.
FITTED_ROUGH=${FITTED_ROUGH:?FITTED_ROUGH in the environment, as the job hands it}
STEPS=${1:?STEPS}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; W=/tmp/rr/j11; L=/tmp/rr/chain11.log.txt; JT=/tmp/w/j3
cd $D || exit 1; mkdir -p $W; say() { echo "$1 $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $L; }; free() { df -m / | tail -1 | awk '{print $4}'; }
say "chain 11 steps $STEPS rough $(sha256sum donnie-head.rough.glb | cut -c1-8) fitted $(sha256sum $FITTED_ROUGH | cut -c1-8) the join's tree $(git -C $JT rev-parse --short=8 HEAD), differing there $(git -C $JT status --short -uno | wc -l)"
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
x=0
for s in ${STEPS//,/ }; do case $s in
  neck) python3 -B neck_rows_on_the_join.py --tree $JT > $W/neck.txt 2>&1; e=$?; [ $e = 0 ] || x=4
    say "neck_rows_on_the_join exit $e; the join's tree differs $(git -C $JT status --short -uno | wc -l); its own fitted file $(python3 -c "import json;print(json.load(open('$D/neck_px_in_the_mouth_on_the_join.json'))['landed']['fittedSha256'][:8])" 2>/dev/null)" ;;
  stills) for dr in gl ss; do f=$(free); say "line.x5.laugh.$dr: free $f MB"
      [ "$f" -ge 2000 ] || { say "line.x5.laugh.$dr not drawn: under 2,000 MB"; x=3; continue; }
      echo "line.x5.laugh.$dr|rough|$FITTED_ROUGH|$dr|26.3|laughPeakA62f|$LA" > $W/job.$dr.txt
      ROOT=/tmp/w/j2 TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $W/job.$dr.txt $W 4643
      [ -f $W/line.x5.laugh.$dr.png ] || x=5; say "still $dr: $(grep "line.x5.laugh.$dr exit" $W/done.txt | tail -1), sha256 $(sha256sum $W/line.x5.laugh.$dr.png 2>/dev/null | cut -c1-8), j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
    done ;;
  traces) for dr in gl ss; do python3 -B trace_box.py --still $W/line.x5.laugh.$dr.png --glb $FITTED_ROUGH --box 700,515,885,615 --out $W/line.x5.laugh.$dr.trace.json > $W/trace.$dr.log 2>&1; e=$?; [ $e = 0 ] || x=6; say "trace $dr exit $e"; done ;;
  line) python3 -B line_px_by_part_row.py --tree $JT --fitted $FITTED_ROUGH --gl $W/line.x5.laugh.gl.png:$W/line.x5.laugh.gl.trace.json --ss $W/line.x5.laugh.ss.png:$W/line.x5.laugh.ss.trace.json > $W/line.txt 2>&1; e=$?; [ $e = 0 ] || x=7
    say "line_px_by_part_row exit $e: $(tail -1 $W/line.txt | cut -c1-300)" ;;
  *) say "no step $s"; x=2 ;;
esac; done
rm -rf $D/__pycache__ $S/__pycache__; say "chain 11 done, exit $x"; exit $x
