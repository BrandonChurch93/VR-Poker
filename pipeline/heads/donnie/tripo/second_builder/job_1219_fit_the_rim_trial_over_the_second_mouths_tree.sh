#!/bin/bash
# job 1219 (second builder; B6073 (5), paper work by files): the second mouth's fit (tree /tmp/w/fs, tag fs1, as the standing pair's
# w7.fs1) laid on the rim trial d8ca3420 that already stands on scratch, so that the trial can be READ as the page would draw it. No
# new trial is made; no draw, no browser. The second mouth STATED that his fit of d8ca3420 reads eff5cb15: this job says what it reads
# here. One process; it writes /dev/shm/f/rim1.fs1.* alone.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; L=/dev/shm/g/b40/log.txt
[ "$(sha256sum /dev/shm/t/rim1.film.glb | cut -c1-8)" = d8ca3420 ] || { echo "STOP: not d8ca3420" >> $L; exit 1; }
echo "fit of the rim trial over fs: $(bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh rim1 /tmp/w/fs fs1 film 2>&1 | tr '\n' ';' | cut -c1-420) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
