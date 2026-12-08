#!/bin/bash
# q69: trial t2 = the carried fit n7 with ONE thing changed: teethLightAfterLift.film {"1": 0.65} (the film upper row's point colours times 0.65 after the lift;
# the rough's 0.327 as it stands). Built on film, its room reading, then the page's film rows at headShare 0.8 from his face's front on 1e60236be.
C=1e60236be; rm -f /tmp/s75/q69.done; : > /tmp/s75/q69.prog; until [ -s /tmp/s75/q68.done ]; do sleep 3; done
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q69.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; }
bash /tmp/don/build2.sh t2 film /tmp/don/t18/t2.fit.json > /tmp/s77/t2.build.log 2>&1; P built
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/t2.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_E_t2F08.log tests/world.donnie.mouthpage -t film; P t2F08
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q69.done
