#!/bin/bash
# trial_h1b_over_the_second_mouths_pair_rough_laugh_2.sh (the first one, with the stills drawn by stills_by_jobs_2.sh and
# ring_still_root_named_at_every_hook.mjs: on his tree the first tool finds no root on rough, 6 of 6 stills exit 1, 9:33 AM Dec 9): B5032 (3), the first reading of h1b laid over the second mouth's pair fs1
# (his commit c72fe573a, carried, not named): the ROUGH laugh's lower teeth. The fitted files are made before by
# fit_a_trial_pair_on_a_tree_of_the_mouths.sh (K.fs1.n.rough.glb for K = w7, the STANDING raw rough, whose fitted file is his own
# 695d329a, and K = h1b). Here: six stills of the laugh's peak from the seat drawn on HIS page (the tree /tmp/w/fs at c72fe573a;
# gl and ss at 26.3, gl at 70), then lower_teeth_px_across_the_opening.py on the 26.3 stills, gl and ss, the standing one first.
# Stills to /dev/shm/rr3/ws, prints to /dev/shm/g/fs1. It changes no tree and judges nothing; h1b is a trial, not placed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; F=/dev/shm/f; W=/dev/shm/rr3/ws; G=/dev/shm/g/fs1; mkdir -p $W $G; L=$G/log.txt; : > $L
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
J=$G/jobs.txt; : > $J
for K in w7 h1b; do h=$F/$K.fs1.n.rough.glb; [ -f $h ] || { echo "no $h" >> $L; exit 1; }
  echo "${K}S.rough.laugh|rough|$h|gl|26.3|laughPeakA62f|$LA" >> $J; echo "${K}S.rough.laugh.ss|rough|$h|ss|26.3|laughPeakA62f|$LA" >> $J; echo "${K}S.rough.laugh.70|rough|$h|gl|70|laughPeakA62f|$LA" >> $J
done
echo "fs tree $(git -C /tmp/w/fs rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/fs status --short | wc -l); fitted w7 $(sha256sum $F/w7.fs1.n.rough.glb | cut -c1-8) h1b $(sha256sum $F/h1b.fs1.n.rough.glb | cut -c1-8)" >> $L
rm -f $W/done.txt; ROOT=/tmp/w/fs TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643; echo "stills exit $? $(ls $W/*S.rough.laugh*.png 2>/dev/null | wc -l) of 6, fs differs $(git -C /tmp/w/fs status --short | wc -l)" >> $L
cd $D || exit 1
for d in gl ss; do x=; [ $d = ss ] && x=.ss
  python3 -B second_builder/lower_teeth_px_across_the_opening.py --still standingOverFs1=$W/w7S.rough.laugh$x.png --still h1bOverFs1=$W/h1bS.rough.laugh$x.png \
    --says "B5032 (3): h1b (a trial, not placed) laid over the second mouth's pair fs1 (c72fe573a, carried, not named), the rough laugh's lower teeth, drawer $d, drawn on his page; the standing raw rough 0ede6f9a through the same fit (his 695d329a) first" \
    --out $G/lower_teeth_rough_laugh_$d.json > $G/lower_teeth_rough_laugh_$d.txt 2>&1; echo "lower teeth $d exit $?" >> $L
done
rm -rf $S/__pycache__ $D/__pycache__; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
