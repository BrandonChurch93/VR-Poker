#!/bin/bash
# SCRATCH wf2_chain.sh (B5970 (4)): the trial wf2's draws, one at a time, each after the one before has ended, disk printed before each:
# far dots film rows on bcbbbe7c with the trial's film file laid by DONNIE_FARDOTS_FILM (cap.sh, 1,200 s); far dots rough rows the same way
# (DONNIE_FARDOTS_ROUGH); my three unit files with the trial laid (wf2_rows.sh); the stills of both tiers (wf2_stills.sh, 1,200 s a tier).
# A stall: ONE print by cap.sh, then stop.
D=/tmp/l13; GF=/tmp/l11/wf2.film.glb; GR=/tmp/l11/wf2.rough.glb; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; rm -f $D/wf2_chain.done
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/wf2_chain.prog; }; : > $D/wf2_chain.prog
ok(){ [ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3000 ] || { P "STOPPED under a floor"; echo stop > $D/wf2_chain.done; exit 1; }; }
ok; P "before the far dots film draw, trial $(sha256sum $GF | cut -c1-8)"
ENVV="DONNIE_FARDOTS_FILM=$GF" bash /tmp/don/cap.sh $C $D/far_wf2.film.log tests/world.donnie.fardots -t "film"; P "fardots film: $(cat $D/far_wf2.film.log.capdone 2>/dev/null) $(ls $D/far_wf2.film.log.stall 2>/dev/null)"
[ -e $D/far_wf2.film.log.stall ] && { echo "STOPPED on a stall" > $D/wf2_chain.done; exit 1; }
ok; P "before the far dots rough draw, trial $(sha256sum $GR | cut -c1-8)"
ENVV="DONNIE_FARDOTS_ROUGH=$GR" bash /tmp/don/cap.sh $C $D/far_wf2.rough.log tests/world.donnie.fardots -t "rough"; P "fardots rough: $(cat $D/far_wf2.rough.log.capdone 2>/dev/null) $(ls $D/far_wf2.rough.log.stall 2>/dev/null)"
[ -e $D/far_wf2.rough.log.stall ] && { echo "STOPPED on a stall" > $D/wf2_chain.done; exit 1; }
ok; P "before the unit rows"
bash $D/wf2_rows.sh; P "rows: $(cat $D/rows.done 2>/dev/null)"
ok; P "before the film stills"
timeout 1200 bash $D/wf2_stills.sh film; P "film stills: $(cat $D/drawn.film.done 2>/dev/null)"
ok; P "before the rough stills"
timeout 1200 bash $D/wf2_stills.sh rough; P "rough stills: $(cat $D/drawn.rough.done 2>/dev/null)"
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/wf2_chain.done
