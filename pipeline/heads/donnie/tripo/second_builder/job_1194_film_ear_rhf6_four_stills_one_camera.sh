#!/bin/bash
# job 1194 (second builder; B6022 (4)): FOUR STILLS, ONE CAMERA: the seat's camera (place 0,1.25,0.898; aim 0.827,1.26,0; 1600 by 900) at
# setCamera 26.3 and 13.3, the page's own state, the gl drawer, tier film, on my tree's page /tmp/w/j2 (3ee7ed375): the standing film ecafd11e
# and the built film of RHF6, each laid in over the page's own by the stills tool. Records beside each still. Then the px that differ, counted.
# Stills go to /dev/shm/rr3/ws6 (outside the tree). One browser at a time. Nothing is drawn on a still.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b39; W=/dev/shm/rr3/ws6; mkdir -p $G $W; L=$G/stills.log
free=$(df -m / | awk 'NR>1{print $4}'); echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free on / $free MB" > $L; [ "$free" -ge 2000 ] || { echo "not run: under the floor" >> $L; exit 3; }
[ -s /dev/shm/t/rhf6.film.glb ] || { echo "not run: no built file" >> $L; exit 4; }
echo "j2 $(git -C /tmp/w/j2 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j2 status --short | wc -l) ; standing $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) built $(sha256sum /dev/shm/t/rhf6.film.glb | cut -c1-8)" >> $L
J=$G/stills_jobs.txt; : > $J
for A in 26.3 13.3; do echo "ear.standing.$A|film|/dev/shm/t/w7.film.glb|gl|$A||" >> $J; echo "ear.rhf6.$A|film|/dev/shm/t/rhf6.film.glb|gl|$A||" >> $J; done
rm -f $W/done.txt; ROOT=/tmp/w/j2 TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643
cat $W/done.txt >> $L; echo "j2 differs $(git -C /tmp/w/j2 status --short | wc -l)" >> $L
cd $S
for A in 26.3 13.3; do python3 -B two_stills_cropped_alike_at_1x.py --a $W/ear.standing.$A.png --b $W/ear.rhf6.$A.png --split-at 800 --says "B6022 (4): the standing film and the built film of RHF6 from the seat at $A, gl: the px that differ; no cut" --record $G/stills_px_that_differ_$A.json >> $L 2>&1; done
echo "end $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; rm -rf __pycache__
