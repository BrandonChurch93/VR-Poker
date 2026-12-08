#!/bin/bash
# q81: the row of B3747 (2) with the parts' picture's codes printed (why the page finds no lower tooth under the opening): rough rows first (about 1 min), then film,
# both on the tree's own heads, tree 4c7bd8457 with the clone's working test file laid, headShare 0.8, face's front. After q80.
until [ -s /tmp/s75/q80.done ]; do sleep 3; done
rm -f /tmp/s75/q81.done; : > /tmp/s75/q81.prog; C=4c7bd8457
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk 'NR==2{print $7}')" >> /tmp/s75/q81.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; }
lay; ENVV="X_NONE=1" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_base08u_R.log tests/world.donnie.mouthpage -t rough; P rough
lay; ENVV="X_NONE=1" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_base08u.log tests/world.donnie.mouthpage -t film; P film
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q81.done
