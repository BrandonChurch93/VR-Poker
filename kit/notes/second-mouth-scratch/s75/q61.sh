#!/bin/bash
# q61: the upper row's shift on b48's fit (n7.fit.json), film alone: z05, z10 = upperShiftMm z +0.5, +1.0 (forward); y05, y10 = y -0.5 -> 0, +0.5 (up).
rm -f /tmp/s75/q61.done; : > /tmp/s75/q61.prog
for n in z05 z10 y05 y10; do bash /tmp/don/build2.sh $n film /tmp/don/t18/$n.fit.json >> /tmp/s75/q61.prog 2>&1; done
echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q61.done
