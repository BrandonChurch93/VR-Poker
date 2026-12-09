#!/bin/bash
# trial h2 (not placed), J7: chain 1 (the readings of the files alone) in a private copy of the folder, then the suite's rows.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/h2s; mkdir -p $G
bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh h2 /dev/shm/t/h2.rough.glb /dev/shm/t/h2.film.glb $S/trial_chain_1_readings_of_the_files_alone.sh > $G/h2.chain1.out.txt 2>&1; echo "chain 1 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/log.txt
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.h2 --out $G/h2.rows.after1.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/h2.rows.after1.txt 2>&1; echo "rows 1 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/log.txt
rm -rf pipeline/heads/donnie/tripo/__pycache__
