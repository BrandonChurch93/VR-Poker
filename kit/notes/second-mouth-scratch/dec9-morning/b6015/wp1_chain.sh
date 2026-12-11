#!/bin/bash
# SCRATCH wp1_chain.sh (B6015 (1)): the make wp1's rows and draws, one at a time, disk printed before each; the chain ends at its first stop under a floor
# (memory 1,500 MB, disk 3,000 MB) or on a stall. Order: my unit rows; wr2's far dots drawn again (the count before); the make's far dots (the count after); the stills; the make's rough page (beside, no bar).
D=/tmp/l27; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; W=make; rm -f $D/chain.$W.done
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/chain.$W.prog; }; : > $D/chain.$W.prog
ok(){ [ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3000 ] || { P "STOPPED under a floor before $1"; echo "stop before $1" > $D/chain.$W.done; exit 1; }; }
cap(){ # $1 env, $2 log, $3 test, $4 name
  ok "$4"; P "before $4"; ENVV="$1" bash /tmp/don/cap.sh $C $2 $3 -t "rough"; P "$4: $(cat $2.capdone 2>/dev/null)"
  [ -e $2.stall ] && { echo "STOPPED on a stall at $4" > $D/chain.$W.done; exit 1; }; [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3000 ] || { P "under the disk floor after $4"; echo "stop after $4" > $D/chain.$W.done; exit 1; }; }
G=$D/wp1.rough.glb; [ -s $G ] || { echo "no make" > $D/chain.$W.done; exit 1; }
ok "the unit rows"; P "before the unit rows, make $(sha256sum $G | cut -c1-8)"; bash $D/b/wp1_rows.sh; P "rows: $(cat $D/rows.done 2>/dev/null); $(grep -c STOPPED /tmp/t2d/rows.wp1.out) stops"
grep -q STOPPED /tmp/t2d/rows.wp1.out && { echo "stop at the unit rows" > $D/chain.$W.done; exit 1; }
cap "DONNIE_FARDOTS_ROUGH=/tmp/l18/wr2.rough.glb" $D/far_wr2b.rough.log tests/world.donnie.fardots "wr2's far dots, the count before"
cap "DONNIE_FARDOTS_ROUGH=$G" $D/far_wp1.rough.log tests/world.donnie.fardots "the make's far dots, the count after"
ok "the stills"; P "before the stills"; timeout 1200 bash $D/b/wp1_stills.sh; P "stills: $(cat $D/drawnr.done 2>/dev/null)"
grep -q STOPPED $D/drawnr.done 2>/dev/null && { echo "stop at the stills" > $D/chain.$W.done; exit 1; }
cap "DONNIE_MOUTHPAGE_ROUGH=$G" $D/page_wp1.rough.log tests/world.donnie.mouthpage "the make's page"
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/chain.$W.done
