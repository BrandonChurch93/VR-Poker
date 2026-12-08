#!/bin/bash
# q57: which key the 14.85 mm gum move is: ra right lift alone, rb left 6 alone, rd no ends key (edge and smile keys alone), r7 left 7.
rm -f /tmp/s75/q57.done; : > /tmp/s75/q57.prog
for n in ra rb rd r7; do bash /tmp/don/build2.sh $n film /tmp/don/t18/$n.fit.json >> /tmp/s75/q57.prog 2>&1; done
echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q57.done
