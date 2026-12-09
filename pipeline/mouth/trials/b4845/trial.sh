#!/bin/bash
# trial.sh: B4845 (2), the ONE trial (film alone): the jaw's ride read from the skin outside the head's changed corner box (jawReadSkipsBoxMm).
# Scratch tool /tmp/salB/jaw/tools (the fit branch's tool at c48b27190 + the one reading change), recipe sal.jaw.json. One fit at a time.
T=/tmp/salB/jaw/tools; O=/tmp/salB/jaw; H=3fe18e02b805c511ad6d35b2af43ce0afccdede9; rm -f $O/trial.done
python3 $T/fit_mouth_first.py --man sal --tier film --in /tmp/salB/in3/sal-head.film.glb --out $O/pair/sal-head.film.glb --fit $O/sal.jaw.json --report $O/sal.film.json --from $H > $O/fit.film.log 2>&1; echo "film rc $? $(date +%T) $(sha256sum $O/pair/sal-head.film.glb | cut -c1-64) $(stat -c %s $O/pair/sal-head.film.glb) B"
python3 $T/fit_mouth_first.py --man sal --tier rough --in /tmp/salB/in3/sal-head.rough.glb --out $O/rough.trial.glb --fit $O/sal.jaw.json --report $O/sal.rough.json --from $H > $O/fit.rough.log 2>&1; echo "rough rc $? $(date +%T) $(sha256sum $O/rough.trial.glb | cut -c1-64) $(stat -c %s $O/rough.trial.glb) B"
python3 $T/fit_mouth_first.py --man sal --tier film --in /tmp/salB/in3/sal-head.film.glb --out $O/ctlpair/sal-head.film.glb --fit $O/sal.jaw.noturn.json --report $O/ctl.film.json --from $H > $O/ctl.film.log 2>&1; echo "film no turn rc $? $(date +%T) $(sha256sum $O/ctlpair/sal-head.film.glb | cut -c1-64)"
cd /tmp/wtsr1; python3 pipeline/mouth/laugh_strip.py $O/pair $O/laughstrip.trial.json > $O/laughstrip.trial.txt 2>&1; echo "laugh_strip rc $? $(date +%T)"
echo done > $O/trial.done
