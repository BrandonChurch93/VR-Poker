#!/bin/bash
# job 1118 (second builder; B5926 (2), a read of stills already drawn; no draw): as job 1117, by the copy lid_page_rows_blink_of_a_trial_page.py (job 1117 found the blink part of the reader refuses a blink still drawn with changed files; the copy reads it and prints what differed). What job 1117 said of itself follows.
# job 1117 (second builder; B5926 (2), a read of stills already drawn; no draw): job 1115's reader call for the blink exited 1
# ("the cards reading comes first": lid_page_rows.py takes the eyes' boxes from the cards look). Here the copy of the reader is run
# again with the cards stills of the same page state on the same drawer (jobs 1110 and 1111: /dev/shm/rr3/t10/NAME/cards.rough.ss)
# and the blink stills of jobs 1115 and 1116 (/dev/shm/rr3/t11/NAME/blink.rough.ss). Reports /dev/shm/g/b15/NAME.pagerows.rough.ss.json.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; R=$S/readers_for_a_trial_page; G=/dev/shm/g/b15; W9=/dev/shm/rr3/t9; L=$G/job1118.log
cd $R || exit 1
for name in own_ss b247e7113_ss; do c=/dev/shm/rr3/t10/$name/cards.rough.ss; b=/dev/shm/rr3/t11/$name/blink.rough.ss
  python3 -B lid_page_rows_blink_of_a_trial_page.py --tier rough --mark-report $W9/wb.rough.json --cards $c/named.rough.rest.png,$c/wb.rough.rest.png --blink $b/named.rough.blink.png,$b/wb.rough.blink.png --out $G/$name.pagerows.rough.ss.json > $G/$name.pagerows.rough.ss.txt 2>&1
  echo "$name pagerows (cards, blink) exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
done
rm -rf $R/__pycache__
