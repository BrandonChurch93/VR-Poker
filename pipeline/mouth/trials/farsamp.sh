#!/bin/bash
# farsamp.sh: B3742 (2), Vince's far frame (seed 2, tick 3,998, night.open, eye 0,1.25,0.898, mouth at 768,461, 13.3 degrees, 1,280 by 720, rough) drawn by
# far_samples.mjs with GL's SAMPLE_COVERAGE set on the page: the flat pair (mask, nomask of /tmp/fardots/samp.*.glb, head f12b7c71), seven stills each.
# One page at a time through slot.sh and guard.sh. Stills /tmp/mouth-proof/fardots/samp/{mask,nomask}/. Read by farsamp.py.
O=/tmp/mouth-proof/fardots/samp; mkdir -p $O/mask $O/nomask
for k in mask nomask; do
  /tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt26 && node pipeline/mouth/far_samples.mjs --man Vince --tier rough --head /tmp/fardots/samp.$k.glb --seed 2 --tick 3998 --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at 768,461 --fovs 13.3 --covers all,0.25,0.5,0.75,0.25i,0.5i,0.75i --out $O/$k > $O/log.$k.txt 2>&1 || echo FAILED farsamp $k"
done
echo d > /tmp/mi/farsamp.done
