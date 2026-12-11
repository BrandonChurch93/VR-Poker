#!/bin/bash
# SCRATCH wr2_chain.sh (B5995 (4c)): the trial wr2's draws, one at a time, each after the one before has ended, disk printed before each:
# after the unit rows (wr2_rows.sh) have ended, the far dots rough rows on bcbbbe7c with the trial laid by DONNIE_FARDOTS_ROUGH (cap.sh, 1,200 s),
# then the stills (wr2_stills.sh, 1,200 s in all). A stall: ONE print by cap.sh, then stop.
D=/tmp/l18; G=$D/wr2.rough.glb; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; rm -f $D/wr2_chain.done; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/wr2_chain.prog; }; : > $D/wr2_chain.prog
until [ -e $D/rows.done ]; do sleep 3; done; P "rows ended: $(cat $D/rows.done)"
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] || { P "STOPPED under the memory floor"; echo stop > $D/wr2_chain.done; exit 1; }
P "before the far dots draw, trial $(sha256sum $G | cut -c1-8)"
ENVV="DONNIE_FARDOTS_ROUGH=$G" bash /tmp/don/cap.sh $C $D/far_wr2.rough.log tests/world.donnie.fardots -t "rough"; P "fardots: $(cat $D/far_wr2.rough.log.capdone 2>/dev/null) $(ls $D/far_wr2.rough.log.stall 2>/dev/null)"
[ -e $D/far_wr2.rough.log.stall ] && { echo "STOPPED on a stall" > $D/wr2_chain.done; exit 1; }
P "before the stills"
timeout 1200 bash $D/wr2_stills.sh; P "stills: $(cat $D/drawnr.done 2>/dev/null)"
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/wr2_chain.done
