#!/bin/bash
# SCRATCH q175.sh <merge>: the trace of clause (b) at tick 40 on the pair (B5088): ONE draw of the far film rows of tick 40 on the tree's own head, under the cap of 1,200 s (B4804),
# with /tmp/g1/shim first on PATH so that the pose of tick 40 as the page gave it is kept in /tmp/g1/pose. A print, no mend.
C=$1; rm -f /tmp/s75/q175.done; : > /tmp/s75/q175.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q175.prog; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); P "start memory $M disk $F"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q175.done; exit 1; }
ENVV="PATH=/tmp/g1/shim:$PATH" bash /tmp/don/cap.sh $C /tmp/g1/far_trace.film.log tests/world.donnie.fardots -t "film, tick 40"
P "$(rg -m1 ' Tests ' /tmp/g1/far_trace.film.log) $(cat /tmp/g1/far_trace.film.log.capdone)"
[ -e /tmp/g1/far_trace.film.log.stall ] && P "STALL, stopped (B4804)"
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q175.done
