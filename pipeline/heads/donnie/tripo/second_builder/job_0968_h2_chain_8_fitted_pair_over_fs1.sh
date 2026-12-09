#!/bin/bash
# trial h2 (not placed), J7: chain 8, the fitted pair (over the second mouth's fit c72fe573a, fs1), then the rows
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/h2s; mkdir -p $G; DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh h2 /dev/shm/t/h2.rough.glb /dev/shm/t/h2.film.glb"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
rows() { cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.h2 --out $G/h2.rows.after$1.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/h2.rows.after$1.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__; python3 /dev/shm/x/p/prog.py $G/h2.rows.after$1.json 12 70 > $G/h2.prog.after$1.txt 2>&1; say "rows $1 done"; }
FIT="FITTED_FILM=/dev/shm/f/h2.fs1.n.film.glb FITTED_ROUGH=/dev/shm/f/h2.fs1.n.rough.glb FIT_REPORT_FILM=/dev/shm/f/h2.fs1.fit.film.json FIT_REPORT_ROUGH=/dev/shm/f/h2.fs1.fit.rough.json"
env $FIT $DR $S/trial_chain_8_the_fitted_pair.sh points,stills,read,neck > $G/h2.chain8.out.txt 2>&1; say "chain 8 exit $?"
rows 8
