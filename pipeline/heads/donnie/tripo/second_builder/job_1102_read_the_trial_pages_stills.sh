#!/bin/bash
# job 1102 (second builder; B5926 (2)): reads, no draw. The cards look's stills of the trial pages of jobs 1100 and 1101 (and of my own
# page, job 1099, as the check that the copies read as the rows' readers do) by the copies in readers_for_a_trial_page/.
# Args: NAME=STILLS_DIR_OF_A_TIER_PATTERN ... as name=dir where dir holds cards.TIER.gl/named.TIER.rest.png and wb.TIER.rest.png.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; R=$S/readers_for_a_trial_page; G=/dev/shm/g/b12; L=$G/job1102.log; W9=/dev/shm/rr3/t9
mkdir -p $G; cd $R || exit 1
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
for tr in "$@"; do name=${tr%%=*}; dir=${tr#*=}
  for tier in rough film; do c=$dir/cards.$tier.gl; [ -f $c/named.$tier.rest.png ] && [ -f $c/wb.$tier.rest.png ] || { echo "$name $tier: no stills $(mt)" >> $L; continue; }
    python3 -B lid_page_rows.py --tier $tier --mark-report $W9/wb.$tier.json --cards $c/named.$tier.rest.png,$c/wb.$tier.rest.png --out $G/$name.pagerows.gl.json > $G/$name.pagerows.$tier.gl.txt 2>&1; a=$?
    python3 -B lid_edge_lamp_left_out.py $c/named.$tier.rest.png $c/wb.$tier.rest.png --mark-report $W9/wb.$tier.json --step 1.3 --report $G/$name.cards.$tier.lamp_left_out.json > $G/$name.cards.$tier.lamp_left_out.txt 2>&1
    echo "$name $tier: pagerows exit $a, lamp reader exit $? $(mt)" >> $L
  done
done
rm -rf $R/__pycache__ $D/__pycache__ $S/__pycache__
