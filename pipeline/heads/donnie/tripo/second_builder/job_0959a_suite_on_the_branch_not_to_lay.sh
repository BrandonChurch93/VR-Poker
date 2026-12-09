#!/bin/bash
# B5301 (4): my folder's suite read once on the branch NOT TO LAY (708fd2123), beside the count on 47ee8bdd. Reads only.
R=/home/user/workspace/VR-Poker; T=pipeline/heads/donnie/tripo; S=$R/$T/second_builder; G=/dev/shm/g/pl; mkdir -p $G; cd $R || exit 1
PL=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; MY=7c26a4dc6; A=/dev/shm/x/fold.pl; B=/dev/shm/x/fold.47; L=$G/log.txt; : > $L
rm -rf $A $B; mkdir -p $A $B
git archive $MY $T | tar -x --strip-components=4 -C $A || exit 2
git show $PL:public/assets/men/donnie-head.film.glb > $A/donnie-head.film.glb && git show $PL:public/assets/men/donnie-head.rough.glb > $A/donnie-head.rough.glb || exit 3
git archive 47ee8bdd $T | tar -x --strip-components=4 -C $B || exit 4
echo "A folder of $MY with the pair of $PL: film $(sha256sum < $A/donnie-head.film.glb | cut -c1-8) rough $(sha256sum < $A/donnie-head.rough.glb | cut -c1-8)" >> $L
echo "B folder of 47ee8bdd as it is: film $(sha256sum < $B/donnie-head.film.glb | cut -c1-8) rough $(sha256sum < $B/donnie-head.rough.glb | cut -c1-8)" >> $L
python3 -B $T/suite_rows.py --dir $A --out $G/suite_rows_my_folder_with_the_pair_of_the_branch_not_to_lay_708fd2123.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/A.txt 2>&1; echo "A exit $?" >> $L
python3 -B $T/suite_rows.py --dir $B --out $G/suite_rows_todays_test_file_on_the_folder_of_47ee8bdd.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/B.txt 2>&1; echo "B exit $?" >> $L
rm -rf $T/__pycache__ $B; echo "done $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
