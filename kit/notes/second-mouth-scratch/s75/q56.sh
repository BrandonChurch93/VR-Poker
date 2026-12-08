#!/bin/bash
# q56: the left lift's ladder on f8's fit (ends.upMm left 2, 4, 6, 8; right 8.5), film alone; the tool's room report read for each. No wtJ.
rm -f /tmp/s75/q56.done; : > /tmp/s75/q56.prog
for n in r2 r4 r6 r8; do bash /tmp/don/build2.sh $n film /tmp/don/t18/$n.fit.json >> /tmp/s75/q56.prog 2>&1; done
echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q56.done
