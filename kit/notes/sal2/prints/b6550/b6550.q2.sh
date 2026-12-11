#!/bin/bash
R=/dev/shm/b6262/b6550.h.sh; S=/tmp/k/b6013/state
until grep -q "B6550-h film DONE" $S; do sleep 1; done
until ! pgrep -f 'vitest' > /dev/null && ! pgrep -x git > /dev/null; do sleep 0.5; done
STP=false FORM=smooth NIGHTS="14 27" bash $R
STP=false FORM=smoothnoE WE=0 NIGHTS="14 27" bash $R
STP=false FORM=smooth NIGHTS="11 16 7 3 12 13 21 26 28 29" bash $R
echo "B6550-q2 ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S
