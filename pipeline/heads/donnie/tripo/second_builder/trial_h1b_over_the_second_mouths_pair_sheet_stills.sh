#!/bin/bash
# trial_h1b_over_the_second_mouths_pair_sheet_stills.sh: B5032 (3), the stills for the sheet of h1b (a trial, not placed) laid over
# the second mouth's pair fs1 (his c72fe573a, carried, not named), both tiers, the standing raw pair through the same fit beside it.
# The kinds and cameras are those of the sheet m407: the laugh's peak and the closed smile, film and rough, gl, from the seat at
# 26.3 and at 70. The four rough laugh stills are those of trial_h1b_over_the_second_mouths_pair_rough_laugh_2.sh (kept if they
# stand in the folder with their records); the other twelve are drawn here on HIS page (/tmp/w/fs) by stills_by_jobs_2.sh and
# ring_still_root_named_at_every_hook.mjs. Stills to /dev/shm/rr3/ws, the log to /dev/shm/g/fs1/sheet_stills.log.txt.
# It changes no tree, lays no sheet and judges nothing.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; F=/dev/shm/f; W=/dev/shm/rr3/ws; G=/dev/shm/g/fs1; mkdir -p $W $G; L=$G/sheet_stills.log.txt; : > $L
LA='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
SM='{"mouthSmileLeft":0.74,"mouthSmileRight":0.74,"cheekSquintLeft":0.48,"cheekSquintRight":0.48}'
J=$G/sheet_jobs.txt; : > $J
for t in rough film; do for K in w7 h1b; do h=$F/$K.fs1.n.$t.glb; [ -f $h ] || { echo "no $h" >> $L; exit 1; }
  for f in laugh smile; do for v in 26.3 70; do x=; [ $v = 70 ] && x=.70; n=${K}S.$t.$f$x
    [ -f $W/$n.png ] && [ -f $W/$n.png.record.json ] && { echo "kept $n $(sha256sum $W/$n.png | cut -c1-8)" >> $L; continue; }
    if [ $f = laugh ]; then echo "$n|$t|$h|gl|$v|laughPeakA62f|$LA" >> $J; else echo "$n|$t|$h|gl|$v|pageSmileDonnie01cede1a|$SM" >> $J; fi
  done; done
done; done
echo "fs tree $(git -C /tmp/w/fs rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/fs status --short | wc -l); to draw $(wc -l < $J); fitted film w7 $(sha256sum $F/w7.fs1.n.film.glb | cut -c1-8) h1b $(sha256sum $F/h1b.fs1.n.film.glb | cut -c1-8) rough w7 $(sha256sum $F/w7.fs1.n.rough.glb | cut -c1-8) h1b $(sha256sum $F/h1b.fs1.n.rough.glb | cut -c1-8)" >> $L
rm -f $W/done.txt; ROOT=/tmp/w/fs TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643
cat $W/done.txt >> $L; echo "stills $(ls $W/*S.*.png 2>/dev/null | wc -l) in the folder, fs differs $(git -C /tmp/w/fs status --short | wc -l); done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
