#!/bin/bash
# SCRATCH pr1_chain.sh (B5800 (b)): the reads of the rough trial pr1, one run at a time, each after the one before has ended: the five stills (seat5r.sh), the rough
# page on bcbbbe7c with the trial laid by DONNIE_MOUTHPAGE_ROUGH, the far dots rough rows by DONNIE_FARDOTS_ROUGH, the gate on 5647fb28 with the trial laid (gate6r.sh).
# Each stops under the floors (memory 1,500 MB, disk 3,000 MB for the gate); the page and the far dots under cap.sh's 1,200 s.
D=/tmp/s113; G=$D/pr1.rough.glb; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; rm -f $D/pr1_chain.done; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/pr1_chain.prog; }; : > $D/pr1_chain.prog
P "start $(sha256sum $G | cut -c1-8)"
timeout 1200 bash $D/seat5r.sh; P "stills: $(cat $D/drawnr.done 2>/dev/null)"
ENVV="DONNIE_MOUTHPAGE_ROUGH=$G" bash /tmp/don/cap.sh $C $D/page_pr1.rough.log tests/world.donnie.mouthpage -t "rough"; P "page: $(cat $D/page_pr1.rough.log.capdone 2>/dev/null)"
ENVV="DONNIE_FARDOTS_ROUGH=$G" bash /tmp/don/cap.sh $C $D/far_pr1.rough.log tests/world.donnie.fardots -t "rough"; P "fardots: $(cat $D/far_pr1.rough.log.capdone 2>/dev/null)"
bash $D/gate6r.sh $G pr1; P "gate: $(cat $D/gate.pr1.done 2>/dev/null)"
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/pr1_chain.done
