#!/bin/bash
# standing_pair_over_fs1_chains_8_and_9_in_a_private_copy.sh: a base line for trial n1's fitted readings (bar L4 of B5443 (2)).
# The folder's fitted readings of the standing pair are read on the join's fit (film 2da45963); n1's are read on the fit over
# the mouths' tree fs1 (44514368). So a value of n1's that differs from the folder's may be the fit's and not n1's. This reads
# the STANDING pair (film ecafd11e, rough 0ede6f9a) fitted over the same tree fs1 (c2ba657f, 695d329a) by the same two chains
# (8: points, stills, read, neck; 9: corner, paleline) in a private copy of its own, /dev/shm/x/fold.s1. Then the suite's rows
# of that copy. No file of the repo changes; nothing is built; it judges nothing.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/s1s; mkdir -p $G
DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh s1 /dev/shm/t/w7.rough.glb /dev/shm/t/w7.film.glb"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
[ "$(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8)" = ecafd11e ] && [ "$(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { say "the pair is not ecafd11e, 0ede6f9a"; exit 1; }
FF=/dev/shm/f/w7.fs1.n.film.glb; FR=/dev/shm/f/w7.fs1.n.rough.glb
[ "$(sha256sum $FF | cut -c1-8)" = c2ba657f ] && [ "$(sha256sum $FR | cut -c1-8)" = 695d329a ] || { say "the fitted pair is not c2ba657f, 695d329a"; exit 1; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
[ "$(df -m /dev/shm | awk 'NR==2{print $4}')" -ge 300 ] || { say "under 300 MB free on /dev/shm: not run"; exit 1; }
env FITTED_FILM=$FF FITTED_ROUGH=$FR FIT_REPORT_FILM=/dev/shm/f/w7.fs1.fit.film.json FIT_REPORT_ROUGH=/dev/shm/f/w7.fs1.fit.rough.json $DR $S/trial_chain_8_the_fitted_pair.sh points,stills,read,neck > $G/s1.chain8.out.txt 2>&1; say "chain 8 exit $?; steps that did not exit 0: $(grep -c 'exit [1-9]' /dev/shm/x/rr.s1/chain8.log.txt)"
env FITTED_FILM=$FF FITTED_ROUGH=$FR $DR $S/trial_chain_9_the_left_corners_bag_and_the_right_corners_pale_line.sh corner,paleline > $G/s1.chain9.out.txt 2>&1; say "chain 9 exit $?; steps that did not exit 0: $(grep -c 'exit [1-9]' /dev/shm/x/rr.s1/chain9.log.txt)"
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.s1 --out $G/s1.rows.after9.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/s1.rows.after9.txt 2>&1
python3 -B $S/suite_rows_against_the_standing_pairs_print.py $G/s1.rows.after9.json 40 70 > $G/s1.prog.after9.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__ $S/__pycache__; say "rows done"
