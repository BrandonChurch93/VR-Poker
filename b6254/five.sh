#!/bin/bash
# five.sh: B6254 (4), the laying-tick probe on five nights of 94f55891, one after another, one process at a time.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || exit 1
sed 's#D=/home/user/see/b6247#D=/home/user/see/b6254#' /tmp/seed4/run17.sh > /tmp/seed4/run54.sh; chmod +x /tmp/seed4/run54.sh
git checkout -q --detach 94f5589136f458af1160a9560f833efccb30f82c || exit 1
one() { [ "$(df -m /home/user | tail -1 | awk '{print $4}')" -gt 700 ] || { echo "under floor" > /tmp/seed4/five.stopped; return 1; }; ZZ_SEED=$1 ZZ_IDS=$2 ZZ_WIN=$3 ZZ_STOP=$4 /tmp/seed4/run54.sh s$1lay; echo "s$1 status $(git status --short | wc -l)" >> /tmp/seed4/five.status; }
: > /tmp/seed4/five.status
one 19 card.1,card.32,card.33 "18869-18901" 18902 &&
one 18 card.3,card.17,card.24,card.32 "24049-24081" 24082 &&
one 16 card.30,card.31 "59413-59445" 59446 &&
one 6 card.0,card.20,card.32 "85717-85749" 85750 &&
one 24 card.5,card.13,card.40,card.42 "111541-111573;114081-114113" 114114
git checkout -q scratch/keysa
echo "end status $(git status --short | wc -l) head $(git rev-parse --short=8 HEAD)" >> /tmp/seed4/five.status; touch /tmp/seed4/five.done
