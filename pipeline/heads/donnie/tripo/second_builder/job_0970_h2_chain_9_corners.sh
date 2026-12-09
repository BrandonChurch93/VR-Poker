#!/bin/bash
# trial h2 (not placed), J7: chain 9, the left corner's bag and the right corner's pale line (fitted over fs1), then the rows
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/h2s; mkdir -p $G; DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh h2 /dev/shm/t/h2.rough.glb /dev/shm/t/h2.film.glb"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
rows() { cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.h2 --out $G/h2.rows.after$1.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/h2.rows.after$1.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__; python3 /dev/shm/x/p/prog.py $G/h2.rows.after$1.json 12 70 > $G/h2.prog.after$1.txt 2>&1; say "rows $1 done"; }
FIT="FITTED_FILM=/dev/shm/f/h2.fs1.n.film.glb FITTED_ROUGH=/dev/shm/f/h2.fs1.n.rough.glb FIT_REPORT_FILM=/dev/shm/f/h2.fs1.fit.film.json FIT_REPORT_ROUGH=/dev/shm/f/h2.fs1.fit.rough.json"
env FITTED_FILM=/dev/shm/f/h2.fs1.n.film.glb FITTED_ROUGH=/dev/shm/f/h2.fs1.n.rough.glb $DR $S/trial_chain_9_the_left_corners_bag_and_the_right_corners_pale_line.sh corner,paleline > $G/h2.chain9.out.txt 2>&1; say "chain 9 exit $?"
rows 9
