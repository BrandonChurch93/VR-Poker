#!/bin/bash
R=/dev/shm/b6262/b6550.h.sh
FORM=room NIGHTS="14 27" bash $R
FORM=roomnoE WE=0 NIGHTS="14 27" bash $R
FORM=film TIER=film WE=0 BUDGET=300 NIGHTS="14 27 11 16 26 21 28 13 29 12 7 3" bash $R
FORM=room NIGHTS="11 16 7 3 12 13 21 26 28 29" bash $R
echo "B6550-q ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/k/b6013/state
