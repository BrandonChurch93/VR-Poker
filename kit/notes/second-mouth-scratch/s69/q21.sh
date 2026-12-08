#!/bin/bash
# SCRATCH q21: the clone's test laid over 0ddba990: the tree's pair both tiers; then rough on b932b68c's build of 533dd94a (93f15389), then the pair of 0ddba990's build of 533dd94a
rm -f /tmp/s69/q21.done; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
K=0ddba990310509d2f92a19dfe76ac361edc92d29
ENVV="" bash /tmp/don/oneb.sh $K /tmp/slit/pg_P.log tests/world.donnie.mouthpage; echo P $(TZ=America/Boise date '+%-I:%M:%S %p') >> /tmp/s69/q21.prog
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/mb/public/assets/men/donnie-head.rough.glb" bash /tmp/don/oneb.sh $K /tmp/slit/pg_mbP.log tests/world.donnie.mouthpage -t rough; echo mb $(TZ=America/Boise date '+%-I:%M:%S %p') >> /tmp/s69/q21.prog
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/mc/public/assets/men/donnie-head.rough.glb DONNIE_MOUTHPAGE_FILM=/tmp/mc/public/assets/men/donnie-head.film.glb" bash /tmp/don/oneb.sh $K /tmp/slit/pg_mcP.log tests/world.donnie.mouthpage; echo mc $(TZ=America/Boise date '+%-I:%M:%S %p') >> /tmp/s69/q21.prog
rm -rf /tmp/lay; echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q21.done
