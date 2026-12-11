#!/bin/bash
# a read of two files from the committed tool: the standing raw film ecafd11e and the scratch film b4 (d8bce9b8, closed red, laid nowhere)
# no head file written; no build; no bar moved; a read on a scratch film calls nothing MET and places nothing
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b7; mkdir -p $G/w4
cd $S
python3 -B which_points_seen_from_the_front_differ_between_two_head_files.py --his /tmp/tripo/his.inframe.glb --a /dev/shm/t/w7.film.glb --b /dev/shm/t/b4.film.glb --scratch $G/w4 --says "Dec 11: which points of the draw head differ in seen from the front between the standing raw film ecafd11e (a) and the scratch film b4 d8bce9b8 (b, closed red, laid nowhere); a read; nothing MET, nothing placed" --out $G/which_points_seen_differ_standing_film_and_scratch_b4.json > $G/job_1239.log 2>&1
echo "exit $?"
rm -rf __pycache__
