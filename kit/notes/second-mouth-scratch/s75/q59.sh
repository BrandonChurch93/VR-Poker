#!/bin/bash
# q59: the dark over the tooth tops by parts (B3627 (4)), the page rows of my working file (tests/world.donnie.mouthpage.test.ts with the no-bar print),
# laid over 0e9ecd9ed in /tmp/wtJ at headShare 0.8: g1's rough, then the tree's rough, then b48f5f03 film, then f8 film.
C=0e9ecd9ed898d9691be21c12289c8487d8d5c610; rm -f /tmp/s75/q59.done; : > /tmp/s75/q59.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q59.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; }
lay; ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/g1.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_D_g1R08.log tests/world.donnie.mouthpage -t rough; P g1R08
lay; ENVV="" bash /tmp/don/oneb.sh $C /tmp/slit/pg_D_treeR08.log tests/world.donnie.mouthpage -t rough; P treeR08
until [ -s /tmp/s75/q58.done ]; do sleep 3; done
lay; ENVV="" bash /tmp/don/oneb.sh $C /tmp/slit/pg_D_b48F08.log tests/world.donnie.mouthpage -t film; P b48F08
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f8.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_D_f8F08.log tests/world.donnie.mouthpage -t film; P f8F08
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q59.done
