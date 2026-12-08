#!/bin/bash
# q82: the row of B3747 (2) with the mended read (the lip's top under the first run of teeth-coloured px of the picture as lit, not the teeth_lower node):
# film on the tree's own head (the base, b48f5f03), film on t2 (6bddf9a9, not carried, to see the row red), then the rough rows on the tree's own head.
# Tree 4c7bd8457 with the clone's working test file laid, headShare 0.8, face's front. After q81.
until [ -s /tmp/s75/q81.done ]; do sleep 3; done
rm -f /tmp/s75/q82.done; : > /tmp/s75/q82.prog; C=4c7bd8457
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk 'NR==2{print $7}')" >> /tmp/s75/q82.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /tmp/s75/q82.test.ts /tmp/lay/tests/world.donnie.mouthpage.test.ts; }
lay; ENVV="X_NONE=1" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_base08v.log tests/world.donnie.mouthpage -t film; P base
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/t2.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_t2F08v.log tests/world.donnie.mouthpage -t film; P t2
lay; ENVV="X_NONE=1" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_base08v_R.log tests/world.donnie.mouthpage -t rough; P rough
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q82.done
