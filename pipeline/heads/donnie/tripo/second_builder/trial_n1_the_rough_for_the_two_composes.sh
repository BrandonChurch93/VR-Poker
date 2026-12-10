#!/bin/bash
# trial_n1_the_rough_for_the_two_composes.sh: bar L4 of the ONE trial for the lump (B5443 (2)). n1's chain 3a ran on film
# alone and its two composes stopped (page compose exit 1, composites exit 1: both tiers must be read; no still and no page
# trace of the rough stood in the copy's scratch), so 23 rows of the mouth on the page still hold the standing film's reading
# (ecafd11e) and are unread on n1. This draws the ROUGH's stills in n1's private copy (chain 2, rough: the standing rough
# 0ede6f9a, as it lies in the copy), reads the rough's page (chain 3: page, rough) with the compose over both tiers, then the
# composites (chain 3: comp), then the suite's rows and their print. No reader is changed. A trial: placed nowhere.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/n1s; mkdir -p $G
DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh n1 /dev/shm/t/w7.rough.glb /dev/shm/t/n1.film.glb"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
[ "$(sha256sum /dev/shm/t/n1.film.glb | cut -c1-8)" = e0478455 ] && [ "$(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { say "the pair is not e0478455, 0ede6f9a"; exit 1; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
[ "$(df -m /dev/shm | awk 'NR==2{print $4}')" -ge 300 ] || { say "under 300 MB free on /dev/shm: not run"; exit 1; }
$DR $S/trial_chain_2_the_mouths_stills.sh rough > $G/n1.chain2r.out.txt 2>&1; say "chain 2 rough exit $?"
$DR $S/trial_chain_3_the_mouth_on_the_page.sh page,comp rough > $G/n1.chain3c.out.txt 2>&1; say "chain 3 page,comp rough exit $?"
say "steps of chain 3 that did not exit 0: $(grep -c 'exit [1-9]' /dev/shm/x/rr.n1/chain3.log.txt) in the whole log; the last lines: $(tail -4 /dev/shm/x/rr.n1/chain3.log.txt | tr '\n' ';' | cut -c1-300)"
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.n1 --out $G/n1.rows.after3c.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/n1.rows.after3c.txt 2>&1
python3 -B $S/suite_rows_against_the_standing_pairs_print.py $G/n1.rows.after3c.json 40 70 > $G/n1.prog.after3c.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__ $S/__pycache__; say "rows 3c done"
