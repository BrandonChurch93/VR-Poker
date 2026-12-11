#!/bin/bash
# SCRATCH wk1_chain.sh <part> (B6009 (5)): the make wk1's draws, one at a time, disk printed before each; the chain ends at its first stop under a floor
# (memory 1,500 MB, disk 3,000 MB) or on a stall. Parts: basepage (wr2's rough page, before the make) | make (rows, the make's page, far dots, stills).
D=/tmp/l21; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; W=$1; rm -f $D/chain.$W.done
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/chain.$W.prog; }; : > $D/chain.$W.prog
ok(){ [ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3000 ] || { P "STOPPED under a floor before $1"; echo "stop before $1" > $D/chain.$W.done; exit 1; }; }
cap(){ # $1 env, $2 log, $3 test, $4 name
  ok "$4"; P "before $4"; ENVV="$1" bash /tmp/don/cap.sh $C $2 $3 -t "rough"; P "$4: $(cat $2.capdone 2>/dev/null)"
  [ -e $2.stall ] && { echo "STOPPED on a stall at $4" > $D/chain.$W.done; exit 1; }; [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3000 ] || { P "under the disk floor after $4"; echo "stop after $4" > $D/chain.$W.done; exit 1; }; }
if [ "$W" = basepage ]; then
  cap "DONNIE_MOUTHPAGE_ROUGH=/tmp/l18/wr2.rough.glb" $D/page_wr2.rough.log tests/world.donnie.mouthpage "wr2's page"
else
  G=$D/wk1.rough.glb; [ -s $G ] || { echo "no make" > $D/chain.$W.done; exit 1; }
  ok "the unit rows"; P "before the unit rows, make $(sha256sum $G | cut -c1-8)"; bash $D/b/wk1_rows.sh; P "rows: $(cat $D/rows.done 2>/dev/null); $(grep -c STOPPED /tmp/t2d/rows.wk1.out) stops"
  grep -q STOPPED /tmp/t2d/rows.wk1.out && { echo "stop at the unit rows" > $D/chain.$W.done; exit 1; }
  cap "DONNIE_MOUTHPAGE_ROUGH=$G" $D/page_wk1.rough.log tests/world.donnie.mouthpage "the make's page"
  cap "DONNIE_FARDOTS_ROUGH=$G" $D/far_wk1.rough.log tests/world.donnie.fardots "the make's far dots"
  ok "the stills"; P "before the stills"; timeout 1200 bash $D/b/wk1_stills.sh; P "stills: $(cat $D/drawnr.done 2>/dev/null)"
fi
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/chain.$W.done
