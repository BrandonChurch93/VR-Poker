#!/bin/bash
# SCRATCH q19.sh: (1) the notches' row on the sheet's kinds h1 and h4 (rough, heads already built with the mixed piece); (2) film trial fe1 = the tree's fit with across.ends on film alone (one thing), built and read by the page's rows on film. Test file as committed in 0ddba990310509d2f92a19dfe76ac361edc92d29.
rm -f /tmp/s69/q19.done
for n in h1 h4; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh 0ddba990310509d2f92a19dfe76ac361edc92d29 /tmp/slit/pg_${n}L.log tests/world.donnie.mouthpage -t rough; done
(cd /tmp/don && bash /tmp/don/build2.sh fe1 film /tmp/don/t18/fe1.fit.json) > /tmp/s69/q19.build 2>&1
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/fe1.film.glb" bash /tmp/don/oneb.sh 0ddba990310509d2f92a19dfe76ac361edc92d29 /tmp/slit/pg_fe1L.log tests/world.donnie.mouthpage -t film
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q19.done
