#!/bin/bash
# ctl.sh: the same tool and the same piece, the recipe WITHOUT turnEdges (the fit branch's sal.json as 1b57c7d04 holds it), film over 3fe18e02b's film: the control for (r2) and (r3)
cd /tmp/wtsr1; O=/tmp/salB/onefit
python3 pipeline/mouth/fit_mouth_first.py --man sal --tier film --in /tmp/salB/in3/sal-head.film.glb --out $O/ctl.film.glb --fit $O/sal.noturn.json --report $O/ctl.film.json --from 3fe18e02b805c511ad6d35b2af43ce0afccdede9 > $O/ctl.film.log 2>&1; echo "ctl rc $? $(date +%T) $(sha256sum $O/ctl.film.glb | cut -c1-64) $(stat -c %s $O/ctl.film.glb) B"
echo done > $O/ctl.done
