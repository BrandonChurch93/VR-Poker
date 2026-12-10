#!/bin/bash
# trial_n1_far_eye_read_again_in_a_private_copy.sh (second builder; B5443 (2), bar L4): my miss of 6:22 PM, Dec 9. Chain 7's
# far eye step drew n1's six stills (exit 0 each) and far_eye_dark.py then left exit 1 on both drawers: "no record beside
# /dev/shm/rr3/fe/fe.gl.1/named.film.rest.png". The NAMED file's six stills must lie in the view's scratch before the chain
# (the chain's own words say so) and I had not laid them for n1. This lays a copy of /dev/shm/rr3/fe (the standing head's
# reading used the same six stills) into /dev/shm/x/rr3.n1/fe and runs the readers alone (READ_ONLY=1: no still is drawn),
# then the suite's rows. A trial: nothing is landed; it judges nothing.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/n1s; mkdir -p $G
DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh n1 /dev/shm/t/w7.rough.glb /dev/shm/t/n1.film.glb"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
[ "$(sha256sum /dev/shm/t/n1.film.glb | cut -c1-8)" = e0478455 ] && [ "$(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { say "the pair is not e0478455, 0ede6f9a"; exit 1; }
[ -d /dev/shm/rr3/fe/fe.gl.1 ] && [ -d /dev/shm/x/rr3.n1/fe2/fe.gl.1 ] || { say "the named stills or n1's far eye stills do not stand"; exit 1; }
[ -d /dev/shm/x/rr3.n1/fe ] || cp -r /dev/shm/rr3/fe /dev/shm/x/rr3.n1/fe
env READ_ONLY=1 $DR $S/trial_chain_7_the_lids_and_the_far_eye.sh fareye film > $G/n1.chain7fr.out.txt 2>&1; say "chain 7 fareye read again exit $?; its last lines: $(tail -3 /dev/shm/x/rr.n1/chain7.log.txt | tr '\n' ';' | cut -c1-300)"
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.n1 --out $G/n1.rows.after7fr.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/n1.rows.after7fr.txt 2>&1
python3 -B $S/suite_rows_against_the_standing_pairs_print.py $G/n1.rows.after7fr.json 40 70 > $G/n1.prog.after7fr.txt 2>&1; rm -rf pipeline/heads/donnie/tripo/__pycache__ $S/__pycache__; say "rows 7fr done"
