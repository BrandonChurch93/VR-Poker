#!/bin/bash
# job 1230 (second builder): TWELVE STILLS, ONE CAMERA, as job 1194 drew four (the seat's camera: place 0,1.25,0.898; aim 0.827,1.26,0;
# 1600 by 900; setCamera 26.3 and 13.3; tier film; my tree's page /tmp/w/j2): the standing film ecafd11e and the scratch film of the sixth
# rule a4ed93f6, each laid in over the page's own by the stills tool,
#   (a) at rest on the ss drawer (job 1194 read rest on gl alone);
#   (b) at the face widestSpeech (viseme_aa 1, jawOpen 0.749) on gl and on ss (the face at which one count of shape normals parts by one point).
# Records beside each still. Then the px that differ between the two stills of one drawer, angle and state, counted. A read: nothing is
# written to a head file, nothing is placed, nothing is drawn on a still. Stills go to /dev/shm/rr3/ws7 (outside the tree). One browser at a time.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b41; W=/dev/shm/rr3/ws7; mkdir -p $G $W; L=$G/stills.log
free=$(df -m / | awk 'NR>1{print $4}'); echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free on / $free MB" > $L; [ "$free" -ge 2000 ] || { echo "not run: under the floor" >> $L; exit 3; }
[ -s /dev/shm/t/rhf6.film.glb ] && [ -s /dev/shm/t/w7.film.glb ] || { echo "not run: a head file is missing" >> $L; exit 4; }
echo "j2 $(git -C /tmp/w/j2 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j2 status --short | wc -l) ; standing $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) scratch $(sha256sum /dev/shm/t/rhf6.film.glb | cut -c1-8)" >> $L
J=$G/stills_jobs.txt; : > $J; SH='{"viseme_aa":1,"jawOpen":0.749}'
for A in 26.3 13.3; do
  echo "ear.standing.rest.ss.$A|film|/dev/shm/t/w7.film.glb|ss|$A||" >> $J; echo "ear.rhf6.rest.ss.$A|film|/dev/shm/t/rhf6.film.glb|ss|$A||" >> $J
  for D in gl ss; do
    echo "ear.standing.widestSpeech.$D.$A|film|/dev/shm/t/w7.film.glb|$D|$A|widestSpeech|$SH" >> $J; echo "ear.rhf6.widestSpeech.$D.$A|film|/dev/shm/t/rhf6.film.glb|$D|$A|widestSpeech|$SH" >> $J
  done
done
rm -f $W/done.txt; ROOT=/tmp/w/j2 TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643
cat $W/done.txt >> $L; echo "j2 differs $(git -C /tmp/w/j2 status --short | wc -l)" >> $L
cd $S
for A in 26.3 13.3; do for K in rest.ss widestSpeech.gl widestSpeech.ss; do
  free=$(df -m / | awk 'NR>1{print $4}'); echo "== $K $A (free $free MB)" >> $L
  python3 -B two_stills_cropped_alike_at_1x.py --a $W/ear.standing.$K.$A.png --b $W/ear.rhf6.$K.$A.png --split-at 800 --says "the standing film and the scratch film of the sixth rule from the seat at $A, $K: the px that differ; no cut" --record $G/stills_px_that_differ_$K.$A.json >> $L 2>&1
done; done
echo "end $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; rm -rf __pycache__
