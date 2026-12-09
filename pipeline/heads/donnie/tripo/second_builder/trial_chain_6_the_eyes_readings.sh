#!/bin/bash
# trial_chain_6_the_eyes_readings.sh STEPS TIER [TIER] (second builder): a chain for
# trial_pair_in_a_private_copy_of_the_folder_2.sh. The eyes' page readings of the TIER head file that lies in the folder (inside
# the view: the COPY), read from the stills of trial_chain_5_the_eyes_stills.sh (/tmp/rr/e, the counting copies' reports in
# /tmp/rr/m) by the folder's own scripts as they stand. STEPS, comma separated, in the order given:
#   page    reread_eye_page.sh TIER (pupil_row, lid_edge, lid_page_rows, ring_parted) into /tmp/rr/o2, then its four jsons
#           (pupil_on_the_page, lid_edge_on_the_page, lid_edge_on_the_page_26_3, ring_parted_on_the_page_26_3) laid into the folder
#   page2   reread_eye_page2.sh TIER (lid_edge at the laugh, reread_dark_part.py, ring_row.py), logs in /tmp/rr/o3
#   aim     eye_aim.py --glb --record (the gl still at 26.3) and reread_eye_aim.py --on 3ee7ed37 --write
#   shade   reread_shade_under_the_roll.py --tier TIER --stills /tmp/rr/e --write
#   nose    reread_eye_page2.sh both (nose_corner_dark_px.py; it needs BOTH tiers' gl stills and whole-ball reports, so it
#           runs once, after the tiers' steps, and only if both stand)
# Each step says its exit in /tmp/rr/chain6.log.txt. It draws nothing and judges nothing; a reading of a trial pair lies in
# the copy alone and is landed by no one.
STEPS=${1:?STEPS}; shift; TIERS=${*:-film rough}; D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; E=/tmp/rr/e; M=/tmp/rr/m; L=/tmp/rr/chain6.log.txt
SAYS=${SAYS:-read again on a trial pair in a private copy of the folder, landed by no one}
cd $D || exit 1; say() { echo "$1 $(date -u +%T)" >> $L; }
say "chain 6 steps $STEPS tiers $TIERS film $(sha256sum donnie-head.film.glb | cut -c1-8) rough $(sha256sum donnie-head.rough.glb | cut -c1-8)"
for s in ${STEPS//,/ }; do case $s in
  page) for t in $TIERS; do EDIR=$E MDIR=$M ODIR=/tmp/rr/o2 bash $D/reread_eye_page.sh $t; say "reread_eye_page $t exit $?: $(grep -c ' exit 0 ' /tmp/rr/o2/done.txt) lines exit 0 of $(grep -c ' exit ' /tmp/rr/o2/done.txt)"
      for f in pupil_on_the_page lid_edge_on_the_page lid_edge_on_the_page_26_3 ring_parted_on_the_page_26_3; do cp /tmp/rr/o2/$f.json $D/$f.json; done; say "four jsons laid $t exit $?"; done ;;
  page2) for t in $TIERS; do EDIR=$E MDIR=$M ODIR=/tmp/rr/o3 bash $D/reread_eye_page2.sh $t > /tmp/rr/o3.$t.txt 2>&1; say "reread_eye_page2 $t exit $?: $(grep -c ' exit 0 ' /tmp/rr/o3/done.txt) lines exit 0 of $(grep -c ' exit ' /tmp/rr/o3/done.txt)"; done ;;
  aim) mkdir -p /tmp/rr/o4; for t in $TIERS; do
      # rough: the balls of the rough file carry no dark pupil points of their own; the folder's reading takes them as in the rough
      # file 22389dbb (eye_aim.py --pupil-as-in). Without it eye_aim.py writes NaN, which is no JSON to the suite: all rows unread
      # (seen on h1b, 9:47 AM MT, Dec 9: rows 0). PUPIL_AS_IN_ROUGH names that file; the chain stops the step if its sha256 is another.
      X=(); if [ $t = rough ]; then PA=${PUPIL_AS_IN_ROUGH:-/dev/shm/x/2238.rough.glb}; [ "$(sha256sum $PA 2>/dev/null | cut -c1-8)" = 22389dbb ] || { say "eye_aim rough: no file 22389dbb at $PA, step not run"; continue; }; X=(--pupil-as-in $PA); fi
      python3 -B eye_aim.py --glb donnie-head.$t.glb "${X[@]}" --record $E/n26gl.$t.png.record.json --report /tmp/rr/o4/aim.$t.json > /tmp/rr/o4/aim.$t.log 2>&1; say "eye_aim $t exit $?, NaN in it: $(grep -c NaN /tmp/rr/o4/aim.$t.json)"
      python3 -B reread_eye_aim.py --tier $t --report /tmp/rr/o4/aim.$t.json --on 3ee7ed37 --read-again "$SAYS" --write > /tmp/rr/o4/aim.laid.$t.txt 2>&1; say "reread_eye_aim $t exit $?"; done ;;
  shade) mkdir -p /tmp/rr/o4; for t in $TIERS; do python3 -B reread_shade_under_the_roll.py --tier $t --stills $E --write > /tmp/rr/o4/shade.$t.txt 2>&1; say "reread_shade_under_the_roll $t exit $?"; done ;;
  nose) if [ -f $E/n13gl.film.png ] && [ -f $E/n13gl.rough.png ] && [ -f $M/wb.film.json ] && [ -f $M/wb.rough.json ]; then
      EDIR=$E MDIR=$M ODIR=/tmp/rr/o3 SAYS="$SAYS" bash $D/reread_eye_page2.sh both > /tmp/rr/o3.both.txt 2>&1; say "reread_eye_page2 both exit $?"
    else say "nose: both tiers' stills do not stand yet, not run"; fi ;;
  *) say "no step $s" ;;
esac; done
rm -rf $D/__pycache__; say "chain 6 done"
