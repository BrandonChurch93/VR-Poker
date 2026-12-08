#!/bin/bash
# q67: trial t1 = the carried fit n7 with ONE thing changed: teethLightAfterLift.film {"1": 0.55} (the film upper row's point colours times 0.55 after the lift;
# the rough's 0.327 as it stands). Built on film, its room reading, then the page's film rows at headShare 0.8 from his face's front on 1e60236be.
C=1e60236be; rm -f /tmp/s75/q67.done; : > /tmp/s75/q67.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q67.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; }
bash /tmp/don/build2.sh t1 film /tmp/don/t18/t1.fit.json > /tmp/s77/t1.build.log 2>&1; P built
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/t1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_E_t1F08.log tests/world.donnie.mouthpage -t film; P t1F08
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q67.done
