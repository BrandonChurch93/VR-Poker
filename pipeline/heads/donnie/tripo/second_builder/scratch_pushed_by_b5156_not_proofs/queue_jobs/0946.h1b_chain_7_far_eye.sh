#!/bin/bash
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g; DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh h1b /dev/shm/t/h1b.rough.glb /dev/shm/t/h1b.film.glb"
rows() { cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.h1b --out $G/h1b.rows.after$1.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/h1b.rows.after$1.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__; python3 /dev/shm/x/p/prog.py $G/h1b.rows.after$1.json 12 70 > $G/h1b.prog.after$1.txt 2>&1; }
# h1b: chain 7, the far eye, film (the named file's six stills copied into the view's scratch first); then the rows
mkdir -p /dev/shm/x/rr3.h1b && cp -r /dev/shm/rr3/fe /dev/shm/x/rr3.h1b/ || exit 1
$DR $S/trial_chain_7_the_lids_and_the_far_eye.sh fareye film > $G/h1b.chain7fe.out.txt 2>&1
rows 7fe
