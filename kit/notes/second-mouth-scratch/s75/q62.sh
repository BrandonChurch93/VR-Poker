#!/bin/bash
# q62: after r6: the page film rows (the by-parts print laid, 0.8) on z10 (upper row 1.0 mm forward) and y10 (1.0 mm up), each on b48f5f03 with that alone changed.
C=0e9ecd9ed898d9691be21c12289c8487d8d5c610; rm -f /tmp/s75/q62.done; : > /tmp/s75/q62.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q62.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /tmp/s75/mouthpage.parts.test.ts /tmp/lay/tests/world.donnie.mouthpage.test.ts; }
until [ -s /tmp/slit/pg_D_r6F08.log.done ]; do sleep 3; done; P r6F08
for n in z10 y10; do lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/$n.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_D_${n}F08.log tests/world.donnie.mouthpage -t film; P ${n}F08; done
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q62.done
