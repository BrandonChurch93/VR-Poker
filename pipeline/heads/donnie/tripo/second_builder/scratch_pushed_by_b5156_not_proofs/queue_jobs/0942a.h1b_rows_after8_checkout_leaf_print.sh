#!/bin/bash
# a PRINT: the suite's rows on the second copy (after chain 8) where the clean-checkout leaf is set to 0
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.h1b.c0 --out $G/h1b.rows.after8.c0.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/h1b.rows.after8.c0.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__; python3 /dev/shm/x/p/prog.py $G/h1b.rows.after8.c0.json 20 70 > $G/h1b.prog.after8.c0.txt 2>&1
