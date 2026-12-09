#!/bin/bash
# trial_chain_1_readings_of_the_files_alone.sh (second builder): a chain for trial_pair_in_a_private_copy_of_the_folder.sh.
# The readings that open the head files alone, read again on the pair that lies in the folder (inside the view: the COPY):
#   reread_files.sh (seven readers), its readings laid into the folder as the landings laid them (six whole; eye_opening's two
#   entries added to eye_opening_on_the_file.json's heads beside the older ones);
#   second_builder/trial_reread_file_rows_both_tiers.py --write (the gap at jawOpen 1, the upper lip by parts, the upper row).
# It draws nothing and judges nothing. Its log: /tmp/rr/chain1.log.txt (inside the view).
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; cd $D || exit 1
r=$(sha256sum donnie-head.rough.glb | cut -c1-8); f=$(sha256sum donnie-head.film.glb | cut -c1-8); L=/tmp/rr/chain1.log.txt
mkdir -p /tmp/rr/o /tmp/rr/fr; echo "chain 1 on rough $r film $f, git says $(git status --short | wc -l) files differ, $(date -u +%T)" >> $L
bash reread_files.sh rough_sha256_$r /tmp/rr/o film_sha256_$f
for n in lid_teeth_on_the_file lid_paint_line_on_the_file lid_looks_on_the_file disc_against_his_on_the_file points_that_share_a_place teeth_rows_side_to_side; do
  if [ -s /tmp/rr/o/$n.json ] && python3 -c "import json; json.load(open('/tmp/rr/o/$n.json'))" 2>/dev/null; then cp /tmp/rr/o/$n.json $n.json; echo "laid $n" >> $L; else echo "NOT laid $n (no valid json)" >> $L; fi
done
python3 -B -c "
import json; p='eye_opening_on_the_file.json'; d=json.load(open(p)); n=json.load(open('/tmp/rr/o/eye_opening.json'))
for k in ('rough_sha256_$r', 'film_sha256_$f'): d['heads'][k]=n['heads'][k]
json.dump(d, open(p,'w'), indent=1); print('laid eye_opening entries', [k for k in n['heads']])" >> $L 2>&1
python3 -B second_builder/trial_reread_file_rows_both_tiers.py --out /tmp/rr/fr --write >> $L 2>&1; echo "file rows exit $?" >> $L
rm -rf __pycache__ second_builder/__pycache__; cat /tmp/rr/done.txt >> $L; echo "chain 1 done $(date -u +%T)" >> $L
