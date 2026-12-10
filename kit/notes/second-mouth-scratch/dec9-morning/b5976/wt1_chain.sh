#!/bin/bash
# SCRATCH wt1_chain.sh (B5976 (4c)): the trial wt1's draws, one at a time, each after the one before has ended, disk printed before each:
# the film page's rows on bcbbbe7c with the trial's film file laid by DONNIE_MOUTHPAGE_FILM (cap.sh, 1,200 s); the far dots film rows the
# same way (DONNIE_FARDOTS_FILM); my three unit files with the trial laid (wt1_rows.sh); the film stills (wt1_stills.sh, 1,200 s).
# A stall: ONE print by cap.sh, then stop. A file named /tmp/l16/STOP ends the chain before its next step.
D=/tmp/l16; GF=/tmp/l11/wt1.film.glb; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; rm -f $D/wt1_chain.done
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/wt1_chain.prog; }; : > $D/wt1_chain.prog
ok(){ [ -e $D/STOP ] && { P "STOPPED by my own word"; echo stop > $D/wt1_chain.done; exit 1; }; [ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3000 ] || { P "STOPPED under a floor"; echo stop > $D/wt1_chain.done; exit 1; }; }
ok; P "before the film page draw, trial $(sha256sum $GF | cut -c1-8)"
ENVV="DONNIE_MOUTHPAGE_FILM=$GF" bash /tmp/don/cap.sh $C $D/page_wt1.film.log tests/world.donnie.mouthpage -t "film"; P "page film: $(cat $D/page_wt1.film.log.capdone 2>/dev/null) $(ls $D/page_wt1.film.log.stall 2>/dev/null)"
[ -e $D/page_wt1.film.log.stall ] && { echo "STOPPED on a stall" > $D/wt1_chain.done; exit 1; }
echo page > $D/wt1_page.done
ok; P "before the far dots film draw"
ENVV="DONNIE_FARDOTS_FILM=$GF" bash /tmp/don/cap.sh $C $D/far_wt1.film.log tests/world.donnie.fardots -t "film"; P "fardots film: $(cat $D/far_wt1.film.log.capdone 2>/dev/null) $(ls $D/far_wt1.film.log.stall 2>/dev/null)"
[ -e $D/far_wt1.film.log.stall ] && { echo "STOPPED on a stall" > $D/wt1_chain.done; exit 1; }
echo far > $D/wt1_far.done
ok; P "before the unit rows"
bash $D/wt1_rows.sh; P "rows: $(cat $D/rows.done 2>/dev/null)"
ok; P "before the film stills"
timeout 1200 bash $D/wt1_stills.sh film; P "film stills: $(cat $D/drawn.film.done 2>/dev/null)"
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/wt1_chain.done
