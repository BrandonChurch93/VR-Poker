#!/bin/bash
# trial_n1_eyes_stills_rough_and_the_nose_in_a_private_copy.sh (second builder; B5443 (2), bar L4): n1's chain 6 left its
# nose step unrun at 6:22 PM, Dec 9: nose_corner_dark_px.py needs BOTH tiers' gl stills, and chain 5 had drawn the film's
# alone. This draws the rough's eye stills in n1's copy (chain 5, rough; n1's rough is the standing rough 0ede6f9a) and then
# runs chain 6's nose step with both tiers, then the suite's rows. A trial: nothing is landed; it judges nothing.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/n1s; mkdir -p $G
DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh n1 /dev/shm/t/w7.rough.glb /dev/shm/t/n1.film.glb"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
[ "$(sha256sum /dev/shm/t/n1.film.glb | cut -c1-8)" = e0478455 ] && [ "$(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { say "the pair is not e0478455, 0ede6f9a"; exit 1; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
[ "$(df -m /dev/shm | awk 'NR==2{print $4}')" -ge 300 ] || { say "under 300 MB free on /dev/shm: not run"; exit 1; }
$DR $S/trial_chain_5_the_eyes_stills.sh rough > $G/n1.chain5r.out.txt 2>&1; say "chain 5 rough exit $?; steps that did not exit 0 in the whole log: $(grep -c 'exit [1-9]' /dev/shm/x/rr.n1/chain5.log.txt)"
$DR $S/trial_chain_6_the_eyes_readings.sh nose film rough > $G/n1.chain6n.out.txt 2>&1; say "chain 6 nose exit $?; its last lines: $(tail -3 /dev/shm/x/rr.n1/chain6.log.txt | tr '\n' ';' | cut -c1-300)"
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.n1 --out $G/n1.rows.after6n.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/n1.rows.after6n.txt 2>&1
python3 -B $S/suite_rows_against_the_standing_pairs_print.py $G/n1.rows.after6n.json 40 70 > $G/n1.prog.after6n.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__ $S/__pycache__; say "rows 6n done"
