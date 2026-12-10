#!/bin/bash
# three.sh: the two kinds at once over six seeds of the cells (a read): 8,20,0 and 14,12,6 with creases at k 2, and 8,20,0 at k 1.5
cd /tmp/wp/b1; rm -f three.done; A=""
mk(){ # way k seed name
  d=/tmp/wp/b1/c/$4; [ -f $d/rough_sheet_normal.png ] || HANDS_BROAD_WAY=$1 HANDS_CREASE_K=$2 HANDS_BROAD_SEED=$3 PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/b1/lean_build.py rough $d > $d.log 2>&1; A="$A c$4+n=$d"; }
for s in 1 2 3 4 5; do mk 8,20,0,4,10,0 2 $s 8_20_0_4_10_0_k2_s$s; done
for s in 1 2 3 4 5; do mk 14,12,6,7,6,3 2 $s 14_12_6_7_6_3_k2_s$s; done
mk 8,20,0,4,10,0 1.5 0 8_20_0_4_10_0_k15
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/b1/out6
node /tmp/wp/b1/page_draw.mjs --out /tmp/wp/b1/out6 $A > /tmp/wp/b1/out6.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/b1/out6.log
cd /tmp/wp/b1 && rm -f tab6.txt && PYTHONDONTWRITEBYTECODE=1 nice -n 5 python3 tab.py out6 tab6.txt
for f in c/*_k2_s? c/*_k15; do echo "$f normal $(stat -c %s $f/rough_sheet_normal.png) B colour $(stat -c %s $f/rough_sheet_colour.png) B"; done > sizes6.txt
PYTHONDONTWRITEBYTECODE=1 python3 sheet.py c/*_k2_s? c/*_k15 c/8_20_0_4_10_0_k2 c/14_12_6_7_6_3_k2 > sheet6.txt 2>&1
touch three.done
