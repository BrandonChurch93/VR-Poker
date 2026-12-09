#!/bin/bash
# a TEST of chain 9 on the standing pair in a test copy zz9 (its readings must give the folder's own numbers)
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder
FITTED_FILM=/dev/shm/f/w7.n.film.glb FITTED_ROUGH=/dev/shm/f/w7.n.rough.glb SAYS="a TEST of chain 9 on the standing pair, in a test copy, landed by no one" bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh zz9 /dev/shm/t/w7.rough.glb /dev/shm/t/w7.film.glb $S/trial_chain_9_the_left_corners_bag_and_the_right_corners_pale_line.sh corner,paleline > /dev/shm/g/zz9.chain9.out.txt 2>&1
