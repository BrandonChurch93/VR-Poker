#!/bin/bash
# rows 6 gave 0 rows in 2 s: the suite's own print, then the rows again
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g
cd $R && DONNIE_HEAD_DIR=/dev/shm/x/fold.h1b npx vitest run pipeline/heads/donnie/tripo/shapes.test.mjs > $G/h1b.rows6.vitest.out.txt 2>&1; echo "vitest exit $?" >> $G/h1b.rows6.vitest.out.txt
python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.h1b --out $G/h1b.rows.after6b.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/h1b.rows.after6b.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__; python3 /dev/shm/x/p/prog.py $G/h1b.rows.after6b.json 12 70 > $G/h1b.prog.after6b.txt 2>&1
