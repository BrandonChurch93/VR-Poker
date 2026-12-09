#!/bin/bash
# SCRATCH q170.sh <merge>: the page's rows on the merge itself (the tree's own two head files, no head laid from outside), film then rough, each under the cap of 1,200 s (B4804).
C=$1; rm -f /tmp/s75/q170.done; : > /tmp/s75/q170.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q170.prog; }
for K in film rough; do
  M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "$K start memory $M disk $F"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q170.done; exit 1; }
  ENVV="" bash /tmp/don/cap.sh $C /tmp/g1/page_merge.$K.log tests/world.donnie.mouthpage -t "$K"
  P "$K: $(rg -m1 ' Tests ' /tmp/g1/page_merge.$K.log) $(cat /tmp/g1/page_merge.$K.log.capdone)"
  [ -e /tmp/g1/page_merge.$K.log.stall ] && { P "STALL, stopped (B4804)"; break; }
done
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q170.done
