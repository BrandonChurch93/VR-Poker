#!/bin/bash
# the second mouth's fit (c72fe573a) on the STANDING raw pair (control: his own sha256) and on h1b's raw pair
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder
bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh w7 /dev/shm/fs1 fs1 > /dev/shm/g/fs1.control.txt 2>&1; echo "control exit $?" >> /dev/shm/g/fs1.control.txt
bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh h1b /dev/shm/fs1 fs1 > /dev/shm/g/fs1.h1b.txt 2>&1; echo "h1b exit $?" >> /dev/shm/g/fs1.h1b.txt
