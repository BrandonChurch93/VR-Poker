#!/bin/bash
# q58: the lift's ladder by side on f8's fit, film alone, the tool's room report read for each: l1..l4 = left lift 1..4 mm with the right 0;
# p1, p2, p4, p6 = right lift with the left 0. Two builds side by side. No wtJ.
rm -f /tmp/s75/q58.done; : > /tmp/s75/q58.prog
( for n in l1 l2 l3 l4; do bash /tmp/don/build2.sh $n film /tmp/don/t18/$n.fit.json >> /tmp/s75/q58.prog 2>&1; done ) &
( for n in p1 p2 p4 p6; do bash /tmp/don/build2.sh $n film /tmp/don/t18/$n.fit.json >> /tmp/s75/q58.prog 2>&1; done ) &
wait
echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q58.done
