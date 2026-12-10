#!/bin/bash
# trial_film_alone_chain_in_a_private_copy.sh K SHA8 WHICH: one part of the folder's own readers on a scratch trial K whose FILM
# alone differs from the standing pair (raw film /dev/shm/t/K.film.glb, its sha256 beginning SHA8; the rough is the standing
# rough 0ede6f9a and its fitted file the standing one's over fs1). The parts, in the order they are meant to run:
#   fit  the second mouth's fit of tree /dev/shm/fs1 on K's film (fit_a_trial_pair_on_a_tree_of_the_mouths.sh), and the fit's
#        report lines against the standing film's over the same fit;
#   1    the readings of the files alone;            2    the mouth's stills, film;
#   3a   the mouth on the page, film;                3b   its traced box, film;
#   3c   the rough's stills and page in the copy, then the two composes over both tiers (they stop on film alone);
#   8    the fitted pair (points, stills, read, neck);   4   the chin;   9   the left corner's bag, the right corner's pale line;
#   5    the eyes' stills, film;   5r  the eyes' stills, rough (chain 6's nose step wants both tiers);
#   6    the eyes' readings, film;   6n  the nose step, both tiers;
#   7f   the far eye, film: the named file's six stills (/dev/shm/rr3/fe) are laid into the copy's view first;
#   7l   the lids, film.
# Each part runs in K's private copy of the folder (trial_pair_in_a_private_copy_of_the_folder_2.sh; /dev/shm/x/fold.K), then
# says how many steps of that chain's log did not exit 0 (the wrapper says exit 0 though a step inside left another), then the
# suite's rows of the copy, their print against the standing pair's, and the rows by name against the base line s1 (the
# standing pair over fs1 in its own copy). Outputs: /dev/shm/g/Ks (K.rows.afterWHICH.json, K.prog.afterWHICH.txt,
# K.byname.afterWHICH.txt, log.txt). A trial: placed nowhere, named to no one but the lead; no file of the repo changes; it
# judges nothing.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; K=${1:?K}; H=${2:?SHA8}; W=${3:?which part}; G=/dev/shm/g/${K}s; mkdir -p $G
FILM=/dev/shm/t/$K.film.glb; ROUGH=/dev/shm/t/w7.rough.glb; X=/dev/shm/x/rr.$K
DR="bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh $K $ROUGH $FILM"
say() { echo "$* $(TZ=America/Boise date "+%-I:%M:%S %p")" >> $G/log.txt; }
bad() { [ -f $X/chain$1.log.txt ] && grep -c 'exit [1-9]' $X/chain$1.log.txt || echo "no log"; }
rows() { cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.$K --out $G/$K.rows.after$1.json --before $S/suite_rows_h1b_gate_standing_pair_in_the_folder.json > $G/$K.rows.after$1.txt 2>&1
  python3 -B $S/suite_rows_against_the_standing_pairs_print.py $G/$K.rows.after$1.json 40 70 > $G/$K.prog.after$1.txt 2>&1
  python3 -B $S/suite_rows_two_files_by_name.py --a $K=$G/$K.rows.after$1.json --b s1=$S/suite_rows_standing_pair_over_fs1_in_a_copy_after_chains_8_and_9.json --says "trial $K after part $1 against the base line s1; a print on scratch" --out $G/$K.byname.after$1.json > $G/$K.byname.after$1.txt 2>&1
  rm -rf pipeline/heads/donnie/tripo/__pycache__ $S/__pycache__; say "rows $1 done: $(head -1 $G/$K.prog.after$1.txt | cut -c1-80)"; }
[ "$(sha256sum $FILM | cut -c1-8)" = "$H" ] && [ "$(sha256sum $ROUGH | cut -c1-8)" = 0ede6f9a ] || { say "the pair is not $H, 0ede6f9a: part $W not run"; exit 1; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: part $W not run"; exit 1; }
[ "$(df -m /dev/shm | awk 'NR==2{print $4}')" -ge 300 ] || { say "under 300 MB free on /dev/shm: part $W not run"; exit 1; }
FF=/dev/shm/f/$K.fs1.n.film.glb; FR=/dev/shm/f/w7.fs1.n.rough.glb
case $W in
  fit) bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh $K /dev/shm/fs1 fs1 film > $G/fit.txt 2>&1; say "fit exit $? $(tail -1 $G/fit.txt | cut -c1-80)"
     [ -f $FF ] || { say "no fitted film"; exit 1; }
     cd $R/pipeline/heads/donnie/tripo && python3 -B second_builder/fit_reports_lines_that_differ.py --standing /dev/shm/f/w7.fs1.fit.film.json --trial /dev/shm/f/$K.fs1.fit.film.json --says "trial $K (not placed): the second mouth's fit of tree fs1 on $K's film against the same fit on the standing film" --out $G/fit_lines_${K}_film.json > $G/fit_lines_${K}_film.txt 2>&1; say "fit lines film exit $?"
     find /dev/shm/fs1 $S $R/pipeline/heads/donnie/tripo -maxdepth 3 -name __pycache__ -prune -exec rm -rf {} \; 2>/dev/null;;
  1) $DR $S/trial_chain_1_readings_of_the_files_alone.sh > $G/$K.chain1.out.txt 2>&1; say "chain 1 exit $?; steps not exit 0: $(bad 1)"; rows 1;;
  2) $DR $S/trial_chain_2_the_mouths_stills.sh film > $G/$K.chain2.out.txt 2>&1; say "chain 2 exit $?; steps not exit 0: $(bad 2)"; rows 2;;
  3a) $DR $S/trial_chain_3_the_mouth_on_the_page.sh pf,page,comp,rows,eyes,chinband,px film > $G/$K.chain3a.out.txt 2>&1; say "chain 3a exit $?; steps not exit 0: $(bad 3)"; rows 3a;;
  3b) $DR $S/trial_chain_3_the_mouth_on_the_page.sh box film > $G/$K.chain3b.out.txt 2>&1; say "chain 3b exit $?; steps not exit 0: $(bad 3)"; rows 3b;;
  3c) $DR $S/trial_chain_2_the_mouths_stills.sh rough > $G/$K.chain2r.out.txt 2>&1; say "chain 2 rough exit $?; steps not exit 0: $(bad 2)"
     $DR $S/trial_chain_3_the_mouth_on_the_page.sh page,comp rough > $G/$K.chain3c.out.txt 2>&1; say "chain 3 page,comp rough exit $?; steps not exit 0 in the whole log: $(bad 3)"; rows 3c;;
  8) [ -f $FF ] || { say "no fitted film"; exit 1; }
     env FITTED_FILM=$FF FITTED_ROUGH=$FR FIT_REPORT_FILM=/dev/shm/f/$K.fs1.fit.film.json FIT_REPORT_ROUGH=/dev/shm/f/w7.fs1.fit.rough.json $DR $S/trial_chain_8_the_fitted_pair.sh points,stills,read,neck > $G/$K.chain8.out.txt 2>&1; say "chain 8 exit $?; steps not exit 0: $(bad 8)"; rows 8;;
  4) $DR $S/trial_chain_4_the_chin.sh film > $G/$K.chain4.out.txt 2>&1; say "chain 4 exit $?; steps not exit 0: $(bad 4)"; rows 4;;
  9) [ -f $FF ] || { say "no fitted film"; exit 1; }
     env FITTED_FILM=$FF FITTED_ROUGH=$FR $DR $S/trial_chain_9_the_left_corners_bag_and_the_right_corners_pale_line.sh corner,paleline > $G/$K.chain9.out.txt 2>&1; say "chain 9 exit $?; steps not exit 0: $(bad 9)"; rows 9;;
  5) $DR $S/trial_chain_5_the_eyes_stills.sh film > $G/$K.chain5.out.txt 2>&1; say "chain 5 exit $?; steps not exit 0: $(bad 5)"; rows 5;;
  5r) $DR $S/trial_chain_5_the_eyes_stills.sh rough > $G/$K.chain5r.out.txt 2>&1; say "chain 5 rough exit $?; steps not exit 0 in the whole log: $(bad 5)"; rows 5r;;
  6) $DR $S/trial_chain_6_the_eyes_readings.sh page,page2,aim,shade film > $G/$K.chain6.out.txt 2>&1; say "chain 6 exit $?; steps not exit 0: $(bad 6)"; rows 6;;
  6n) $DR $S/trial_chain_6_the_eyes_readings.sh nose film rough > $G/$K.chain6n.out.txt 2>&1; say "chain 6 nose exit $?; steps not exit 0 in the whole log: $(bad 6)"; rows 6n;;
  7f) [ -d /dev/shm/rr3/fe/fe.gl.1 ] || { say "the named file's far eye stills do not stand"; exit 1; }
     mkdir -p /dev/shm/x/rr3.$K; [ -d /dev/shm/x/rr3.$K/fe ] || cp -r /dev/shm/rr3/fe /dev/shm/x/rr3.$K/fe
     $DR $S/trial_chain_7_the_lids_and_the_far_eye.sh fareye film > $G/$K.chain7f.out.txt 2>&1; say "chain 7 fareye exit $?; steps not exit 0: $(bad 7)"; rows 7f;;
  7l) $DR $S/trial_chain_7_the_lids_and_the_far_eye.sh lids film > $G/$K.chain7l.out.txt 2>&1; say "chain 7 lids exit $?; steps not exit 0 in the whole log: $(bad 7)"; rows 7l;;
  *) say "no part $W"; exit 2;;
esac
