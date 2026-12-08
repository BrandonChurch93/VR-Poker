#!/bin/bash
# q77 (Donnie's head's builder's mail of 8:23 AM, B3731 (3)): my page rows on his trial pair (lip_roll_tuck.py of agent/head-donnie-second d9dd419f on film c79d6710 and
# rough 0ede6f9a), at headShare 0.8 with the faces' two values laid, his face's front; tree 4c7bd8457. Rough under the join's fit (031358a2), film under the join's fit
# (a652f079), then film n7 on his base raw (0ba0ebb8) and n7 on the trial raw (1fa89c2b). Waits for q76 (one drawing job at a time in /tmp/wtJ).
until [ -s /tmp/s75/q76.done ]; do sleep 3; done
C=4c7bd8457; rm -f /tmp/s75/q77.done; : > /tmp/s75/q77.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') mem $(free -m | awk 'NR==2{print $7}')" >> /tmp/s75/q77.prog; }
lay(){ rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay; mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; }
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/Tj.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_TjF08.log tests/world.donnie.mouthpage -t film; P TjF08
[ "$(free -m | awk 'NR==2{print $7}')" -lt 1500 ] && { echo "STOPPED under 1,500 MB" > /tmp/s75/q77.done; exit 1; }
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/hd2n.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_hd2nF08.log tests/world.donnie.mouthpage -t film; P hd2nF08
lay; ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/Tn.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_F_TnF08.log tests/world.donnie.mouthpage -t film; P TnF08
rm -rf /tmp/lay; echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q77.done
