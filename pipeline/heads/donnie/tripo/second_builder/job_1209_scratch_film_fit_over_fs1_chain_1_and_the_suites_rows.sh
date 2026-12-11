#!/bin/bash
# job 1209 (second builder; B6030 (4), the unit rows BY VALUE; a read): the scratch film of the sixth rule (a4ed93f6) beside the standing
# rough, read as the trials h2 and n1 were read (jobs 0963 to 0982): in a private copy of the folder (/dev/shm/x/fold.rhf6, by
# trial_pair_in_a_private_copy_of_the_folder_2.sh), the folder's own readers write their readings of this pair into the COPY, and
# suite_rows.py then reads every row of shapes.test.mjs there beside the standing pair's rows in its copy (s1:
# suite_rows_standing_pair_over_fs1_in_a_copy_after_chains_8_and_9.json). This job: the fit of the scratch film over the second
# mouth's tree /tmp/w/fs (tag fs1, as h2's and the standing's), then chain 1 (the readings of the files alone), then the rows.
# No browser. No file of the repo is changed; nothing is landed, named or committed by this job.
R=/home/user/workspace/VR-Poker; S=$R/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b40; mkdir -p $G; L=$G/log.txt
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
D=$(df -m / | tail -1 | awk '{print $4}'); say "job 1209 start, free $D MB; main $(cd $R && git rev-parse --short=9 HEAD), $(cd $R && git status --short | wc -l) files differing"
[ "$D" -ge 2000 ] || { say "STOP: under 2,000 MB"; exit 1; }
[ "$(sha256sum /dev/shm/t/rhf6.film.glb | cut -c1-8)" = a4ed93f6 ] || { say "STOP: the scratch film is not a4ed93f6"; exit 1; }
[ -e /dev/shm/x/fold.rhf6 ] && { say "STOP: /dev/shm/x/fold.rhf6 stands already"; exit 1; }
say "fit over fs: $(bash $S/fit_a_trial_pair_on_a_tree_of_the_mouths.sh rhf6 /tmp/w/fs fs1 film 2>&1 | tr '\n' ';' | cut -c1-420)"
say "standing fitted over fs: film $(sha256sum /dev/shm/f/w7.fs1.n.film.glb | cut -c1-8) rough $(sha256sum /dev/shm/f/w7.fs1.n.rough.glb | cut -c1-8); scratch film fitted $(sha256sum /dev/shm/f/rhf6.fs1.n.film.glb | cut -c1-8)"
bash $S/trial_pair_in_a_private_copy_of_the_folder_2.sh rhf6 /dev/shm/t/w7.rough.glb /dev/shm/t/rhf6.film.glb $S/trial_chain_1_readings_of_the_files_alone.sh > $G/rhf6.chain1.out.txt 2>&1; say "chain 1 exit $?"
say "the copy: $(tr '\n' ' ' < /dev/shm/x/fold.rhf6.made.txt | cut -c1-200)"
cd $R && python3 -B pipeline/heads/donnie/tripo/suite_rows.py --dir /dev/shm/x/fold.rhf6 --out $G/rhf6.rows.after1.json --before $S/suite_rows_standing_pair_over_fs1_in_a_copy_after_chains_8_and_9.json > $G/rhf6.rows.after1.txt 2>&1; say "rows 1 exit $?"
rm -rf pipeline/heads/donnie/tripo/__pycache__
say "after: main $(cd $R && git status --short | wc -l) files differing; free $(df -m / | tail -1 | awk '{print $4}') MB; done"
