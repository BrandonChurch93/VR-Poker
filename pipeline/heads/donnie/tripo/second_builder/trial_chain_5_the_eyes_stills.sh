#!/bin/bash
# trial_chain_5_the_eyes_stills.sh TIER (second builder): a chain for trial_pair_in_a_private_copy_of_the_folder_2.sh (the
# one whose view holds a scratch /dev/shm/rr3). The stills the eyes' and the lids' page readings are read from, of the TIER
# head file that lies in the folder (inside the view: the COPY), drawn as the landings drew them, one still at a time:
#   eye_still_jobs_either_tier.sh TIER /tmp/rr/ej.TIER 1 : the counting copies (pupil_mark.py; mk and wb) into /tmp/rr/m and
#     one job a still (ring, n17, mk17, wb17, n13gl, n26gl, wb13gl, wb26gl, cards17, nclose, wbclose, the laugh's eight);
#     the jobs are then run here in their order, stills into /tmp/rr/e
#   held_look_lid_edge_draws.sh TIER : the held look at 26.3 (n26, wb26) into /dev/shm/rr3/held
#   cards_look_and_shut_eye_draws.sh TIER : the look at his cards and the shut eye at 26.3 into /dev/shm/rr3/cards
#   then n26, wb26 and the cards' and the blink's folders are copied into /tmp/rr/e under the names reread_eye_page.sh reads
#     (n26.TIER.png, wb26.TIER.png, cards26.TIER/, blink26.TIER/).
# On rough both counting copies' marks are taken as in /dev/shm/x/205d.rough.glb (pupil_mark.py --marks-as-in), as
# laugh_lid_rows_on_a_rough.sh takes them. DRY=1 in the environment: the copies and the jobs are made and listed, none is run.
# It reads no picture and judges nothing.
t=${1:?TIER}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; E=/tmp/rr/e; L=/tmp/rr/chain5.log.txt
say() { echo "$1 $(date -u +%T)" >> $L; }
MA=""; [ $t = rough ] && MA=/dev/shm/x/205d.rough.glb
say "chain 5 tier $t on $(sha256sum $D/donnie-head.$t.glb | cut -c1-8) marks as in ${MA:-none}"
rm -rf /tmp/rr/ej.$t; MARKS_AS_IN=$MA bash $S/eye_still_jobs_either_tier.sh $t /tmp/rr/ej.$t 1 > /tmp/rr/ej.$t.made.txt 2>&1; say "jobs made exit $? jobs $(ls /tmp/rr/ej.$t | wc -l)"
if [ "$DRY" = 1 ]; then ls /tmp/rr/ej.$t >> $L; ls /tmp/rr/m >> $L; say "dry: none run"; exit 0; fi
for j in $(ls /tmp/rr/ej.$t/*.sh | sort); do bash $j; say "$(basename $j) exit $?"; done
mkdir -p /dev/shm/rr3/held /dev/shm/rr3/cards
bash $S/held_look_lid_edge_draws.sh $t $MA; say "held look exit $?"
bash $S/cards_look_and_shut_eye_draws.sh $t; say "cards look and shut eye exit $?"
cp /dev/shm/rr3/held/n26.$t.png /dev/shm/rr3/held/n26.$t.png.record.json /dev/shm/rr3/held/wb26.$t.png /dev/shm/rr3/held/wb26.$t.png.record.json $E/; say "held copied exit $?"
rm -rf $E/cards26.$t $E/blink26.$t; cp -r /dev/shm/rr3/cards/cards.$t $E/cards26.$t && cp -r /dev/shm/rr3/cards/blink.$t $E/blink26.$t; say "cards and blink copied exit $?"
say "chain 5 $t done, stills in e: $(ls $E/*.png | wc -l), j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
