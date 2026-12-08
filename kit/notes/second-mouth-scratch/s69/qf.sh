#!/bin/bash
rm -f /tmp/s69/qf.done; cd /tmp/don
python3 /tmp/s67/mk2.py lf1 film 1.5 1.5 -1 1 27; python3 /tmp/s67/mk2.py lf2 film 1.5 1.5 0 1 27
bash /tmp/don/build3.sh lf1 film /tmp/don/t18/lf1.fit.json; bash /tmp/don/build3.sh lf2 film /tmp/don/t18/lf2.fit.json
mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
for n in lf1 lf2; do ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/$n.film.glb" bash /tmp/don/oneb.sh f883e76f946b3118529322d2a11866d0a3b7e677 /tmp/slit/pg_$n.log tests/world.donnie.mouthpage -t film; done
rm -rf /tmp/lay
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/qf.done
