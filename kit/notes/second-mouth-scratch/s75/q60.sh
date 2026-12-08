#!/bin/bash
# q60: after q59's b48 film run: the page film rows (my working file with the by-parts print laid, headShare 0.8) on rd (f8's fit with no ends key: the
# room row passes) and on r6 (left lift 6, right 8.5: no tooth moved, gum 14.85 mm), then f8 for its by-parts print.
C=0e9ecd9ed898d9691be21c12289c8487d8d5c610; rm -f /tmp/s75/q60.done; : > /tmp/s75/q60.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q60.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /tmp/s75/mouthpage.parts.test.ts /tmp/lay/tests/world.donnie.mouthpage.test.ts; }
until [ -s /tmp/slit/pg_D_b48F08.log.done ]; do sleep 3; done; P b48F08
for n in rd r6 f8; do lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/$n.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_D_${n}F08.log tests/world.donnie.mouthpage -t film; P ${n}F08; done
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q60.done
