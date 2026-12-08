#!/bin/bash
# farwhy.sh <tag> <head.glb> [flags of far_why.mjs] (env FARMAN, FARTIER, FARTICK, FARAT for another man, tier, tick or px): B3746 (3), one page of Vince's far frame (rough, seed 2, tick 3,998, eye 0,1.25,0.898, mouth at 768,461,
# 13.3 degrees, 1,280 by 720) by far_why.mjs. Out /tmp/mouth-proof/fardots/why/<tag>/. One page at a time through slot.sh and guard.sh.
t=$1; h=$2; shift 2; O=/tmp/mouth-proof/fardots/why/$t; mkdir -p $O
/tmp/mi/slot.sh bash -c "/tmp/mi/guard.sh && cd /tmp/wt26 && node pipeline/mouth/far_why.mjs --man ${FARMAN:-Vince} --tier ${FARTIER:-rough} --head $h --seed 2 --tick ${FARTICK:-3998} --preset night.open --w 1280 --h 720 --from 0,1.25,0.898 --at ${FARAT:-768,461} --fovs 13.3 --out $O $* > $O/log.txt 2>&1 || echo FAILED farwhy $t"
echo d > /tmp/mi/farwhy.$t.done
