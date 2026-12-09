#!/bin/bash
# trial_n1_chain_in_a_private_copy.sh WHICH (1, 2, 3a, 3b, 8, 4, 9): bar L4 of the ONE trial for the lump (B5443 (2)). One chain
# of the folder's own readers on n1 in a private copy of the folder (trial_pair_in_a_private_copy_of_the_folder_2.sh), then the
# suite's rows of the copy and their print against the standing pair's. FILM ALONE: n1's rough is the standing rough (0ede6f9a),
# whose readings stand in the folder already, and its fitted file is the standing one's over fs1. A trial: placed nowhere, named
# to no one but the lead; no file of the repo changes; it judges nothing.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/n1s; mkdir -p $G; W=${1:?which chain}
DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh n1 /dev/shm/t/w7.rough.glb /dev/shm/t/n1.film.glb"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
rows() { cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.n1 --out $G/n1.rows.after$1.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/n1.rows.after$1.txt 2>&1
  python3 -B $S/suite_rows_against_the_standing_pairs_print.py $G/n1.rows.after$1.json 40 70 > $G/n1.prog.after$1.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__ $S/__pycache__; say "rows $1 done"; }
[ "$(sha256sum /dev/shm/t/n1.film.glb | cut -c1-8)" = e0478455 ] && [ "$(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { say "the pair is not e0478455, 0ede6f9a"; exit 1; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: chain $W not run"; exit 1; }
FF=/dev/shm/f/n1.fs1.n.film.glb; FR=/dev/shm/f/w7.fs1.n.rough.glb
case $W in
  1) $DR $S/trial_chain_1_readings_of_the_files_alone.sh > $G/n1.chain1.out.txt 2>&1; say "chain 1 exit $?"; rows 1;;
  2) $DR $S/trial_chain_2_the_mouths_stills.sh film > $G/n1.chain2.out.txt 2>&1; say "chain 2 exit $?"; rows 2;;
  3a) $DR $S/trial_chain_3_the_mouth_on_the_page.sh pf,page,comp,rows,eyes,chinband,px film > $G/n1.chain3a.out.txt 2>&1; say "chain 3a exit $?"; rows 3a;;
  3b) $DR $S/trial_chain_3_the_mouth_on_the_page.sh box film > $G/n1.chain3b.out.txt 2>&1; say "chain 3b exit $?"; rows 3;;
  8) [ -f $FF ] || { say "no fitted film"; exit 1; }
     env FITTED_FILM=$FF FITTED_ROUGH=$FR FIT_REPORT_FILM=/dev/shm/f/n1.fs1.fit.film.json FIT_REPORT_ROUGH=/dev/shm/f/w7.fs1.fit.rough.json $DR $S/trial_chain_8_the_fitted_pair.sh points,stills,read,neck > $G/n1.chain8.out.txt 2>&1; say "chain 8 exit $?"; rows 8;;
  4) $DR $S/trial_chain_4_the_chin.sh film > $G/n1.chain4.out.txt 2>&1; say "chain 4 exit $?"; rows 4;;
  9) [ -f $FF ] || { say "no fitted film"; exit 1; }
     env FITTED_FILM=$FF FITTED_ROUGH=$FR $DR $S/trial_chain_9_the_left_corners_bag_and_the_right_corners_pale_line.sh corner,paleline > $G/n1.chain9.out.txt 2>&1; say "chain 9 exit $?"; rows 9;;
  *) say "no chain $W"; exit 2;;
esac
