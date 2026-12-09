#!/bin/bash
# trial z1 (the two smile shapes' NORMAL rows as signed bytes, least turn 5 deg; B4605 bar (3)): the join's fit on both tiers
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo || exit 1
bash second_builder/fit_a_trial_film.sh z1 > /dev/shm/g/z1.fit.film.txt 2>&1
bash second_builder/fit_a_trial_rough.sh z1 > /dev/shm/g/z1.fit.rough.txt 2>&1
