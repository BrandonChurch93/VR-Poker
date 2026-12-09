#!/bin/bash
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g; DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh h1b /dev/shm/t/h1b.rough.glb /dev/shm/t/h1b.film.glb"
rows() { cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.h1b --out $G/h1b.rows.after$1.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/h1b.rows.after$1.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__; python3 /dev/shm/x/p/prog.py $G/h1b.rows.after$1.json 12 70 > $G/h1b.prog.after$1.txt 2>&1; }
# h1b: chain 8, the fitted pair (points, 15 stills, traces and readers, the join's neck rows); then the rows
FITTED_FILM=/dev/shm/f/h1b.n.film.glb FITTED_ROUGH=/dev/shm/f/h1b.n.rough.glb FIT_REPORT_FILM=/dev/shm/f/h1b.fit.film.json FIT_REPORT_ROUGH=/dev/shm/f/h1b.fit.rough.json $DR $S/trial_chain_8_the_fitted_pair.sh points,stills,read,neck > $G/h1b.chain8.out.txt 2>&1
rows 8
