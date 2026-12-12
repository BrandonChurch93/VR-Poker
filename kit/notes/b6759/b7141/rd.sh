#!/bin/bash
# /dev/shm/b7141/rd.sh <tag> <tier> <from> <to> <topup first tick>: reads one start's print by padrow3.py and by the second road.
cd /dev/shm/b7141; O=c.$1.out.txt
head -1 $O | cut -c1-140; grep -a -E "^exit|passed|failed|FAIL|Error" $O | cut -c1-200
ZZ_TIER=$2 python3 /dev/shm/b7041/padrow3.py $O Vince $3 $4 > row.$1.txt 2>&1; tail -1 row.$1.txt | cut -c1-400
awk -F'|' -v a=$5 'NR>1 && $1+0>=a-4 && $1+0<=a+28 && ($1+0-a)%4==0' row.$1.txt | cut -c1-220
echo "labels on the top up's 24 ticks: $(awk -F'|' -v a=$5 'NR>1 && $1+0>=a && $1+0<=a+23 {print $3}' row.$1.txt | sort | uniq -c | tr -s ' ' | tr '\n' ';')"
echo "ticks with ROW 1 over 0: $(awk -F'|' 'NR>1 && $1+0>0 {split($7,r,","); if (r[1]+0>0) n++} END{print n+0}' row.$1.txt); with FACE rail over 0: $(awk -F'|' 'NR>1 && $1+0>0 {split($8,r,","); if (r[1]+0>0) n++} END{print n+0}' row.$1.txt)"
if [ $2 = film ]; then python3 /dev/shm/b7041/road2.py $O $3 $4 > road2.$1.txt; else python3 /dev/shm/b7085/road2r.py $O $3 $4 > road2.$1.txt; fi; tail -1 road2.$1.txt
