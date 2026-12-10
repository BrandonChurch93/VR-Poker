#!/bin/bash
# trial_n1_eyes_chain_in_a_private_copy.sh WHICH (5, 6, 7f, 7l): bar L4 of the ONE trial for the lump (B5443 (2)), the rows that
# trial_n1_chain_in_a_private_copy.sh leaves unread: the eyes' and the lids' rows of the film head, by the folder's own readers
# in n1's private copy (the same copy, /dev/shm/x/fold.n1), then the suite's rows of the copy and their print against the
# standing pair's. FILM ALONE: n1's rough is the standing rough (0ede6f9a), whose readings stand in the folder. A trial: placed
# nowhere; no file of the repo changes; it judges nothing. (A file of its own: the first one may be running when this is laid.)
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/n1s; mkdir -p $G; W=${1:?which chain}
DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh n1 /dev/shm/t/w7.rough.glb /dev/shm/t/n1.film.glb"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
rows() { cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.n1 --out $G/n1.rows.after$1.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/n1.rows.after$1.txt 2>&1
  python3 -B $S/suite_rows_against_the_standing_pairs_print.py $G/n1.rows.after$1.json 40 70 > $G/n1.prog.after$1.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__ $S/__pycache__; say "rows $1 done"; }
[ "$(sha256sum /dev/shm/t/n1.film.glb | cut -c1-8)" = e0478455 ] && [ "$(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { say "the pair is not e0478455, 0ede6f9a"; exit 1; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: chain $W not run"; exit 1; }
[ "$(df -m /dev/shm | awk 'NR==2{print $4}')" -ge 300 ] || { say "under 300 MB free on /dev/shm: chain $W not run"; exit 1; }
case $W in
  5) $DR $S/trial_chain_5_the_eyes_stills.sh film > $G/n1.chain5.out.txt 2>&1; say "chain 5 exit $?"; rows 5;;
  6) $DR $S/trial_chain_6_the_eyes_readings.sh page,page2,aim,shade,nose film > $G/n1.chain6.out.txt 2>&1; say "chain 6 exit $?"; rows 6;;
  7f) $DR $S/trial_chain_7_the_lids_and_the_far_eye.sh fareye film > $G/n1.chain7f.out.txt 2>&1; say "chain 7 fareye exit $?"; rows 7f;;
  7l) $DR $S/trial_chain_7_the_lids_and_the_far_eye.sh lids film > $G/n1.chain7l.out.txt 2>&1; say "chain 7 lids exit $?"; rows 7l;;
  *) say "no chain $W"; exit 2;;
esac
