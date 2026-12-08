#!/bin/bash
# q63 (B3648: the lift judged on the drawn rows, both tiers): after q62, the 13 page rough rows (by-parts print laid, 0.8) on g0 = g1's fit n7 with the
# rough ends key taken out (before the lift); g1's rough (after) was read in q59 (/tmp/slit/pg_D_g1R08.log).
C=0e9ecd9ed898d9691be21c12289c8487d8d5c610; rm -f /tmp/s75/q63.done; : > /tmp/s75/q63.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q63.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /tmp/s75/mouthpage.parts.test.ts /tmp/lay/tests/world.donnie.mouthpage.test.ts; }
until [ -s /tmp/s75/q62.done ]; do sleep 3; done
lay; ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/g0.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_D_g0R08.log tests/world.donnie.mouthpage -t rough; P g0R08
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q63.done
