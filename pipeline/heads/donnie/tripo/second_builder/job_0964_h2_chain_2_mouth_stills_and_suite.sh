#!/bin/bash
# trial h2 (not placed), J7: chain 2 (the mouth's stills, film and rough) in the private copy, then the suite's rows.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/h2s; mkdir -p $G
bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh h2 /dev/shm/t/h2.rough.glb /dev/shm/t/h2.film.glb $S/trial_chain_2_the_mouths_stills.sh film rough > $G/h2.chain2.out.txt 2>&1; echo "chain 2 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/log.txt
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.h2 --out $G/h2.rows.after2.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/h2.rows.after2.txt 2>&1; echo "rows 2 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/log.txt
rm -rf pipeline/heads/donnie/tripo/__pycache__
