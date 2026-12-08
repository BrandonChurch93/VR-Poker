#!/bin/bash
# q83 (Donnie's head's builder's mail of 9:10 AM): my page rows, film, on his second trial (lip_roll_tuck.py of agent/head-donnie-second 5558d57b0,
# --foot-both-sides --face-x-in 30 --face-x-out 38, on film c79d6710: raw 96e49972; under the join's fit 0b429b75 = /tmp/hd/T2j.film.glb),
# tree 4c7bd8457 with headShare 0.8 and yaw 10 laid, his face's front; the test file is q82's copy. After q82.
until [ -s /tmp/s75/q82.done ]; do sleep 3; done
rm -f /tmp/s75/q83.done; : > /tmp/s75/q83.prog; C=4c7bd8457
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk 'NR==2{print $7}')" >> /tmp/s75/q83.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /tmp/s75/q82.test.ts /tmp/lay/tests/world.donnie.mouthpage.test.ts; }
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q83.done; exit 1; }
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/T2j.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_T2jF08.log tests/world.donnie.mouthpage -t film; P T2j
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q83.done
