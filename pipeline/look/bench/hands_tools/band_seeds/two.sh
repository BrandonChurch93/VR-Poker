#!/bin/bash
# two.sh: two kinds at once on the page (a read): the colour picture's field in four forms, with creases across the arm in the normal picture at k times the probe's depth
cd /tmp/wp/b1; rm -f two.done; A=""
for w in 18,10,0,9,5,0 14,12,6,7,6,3 12,14,-7,6,7,-4 8,20,0,4,10,0; do for k in 1 2 3; do
  n=$(echo $w | tr ',' '_' | tr '-' 'm')_k$k; d=/tmp/wp/b1/c/$n
  [ -f $d/rough_sheet_normal.png ] || HANDS_BROAD_WAY=$w HANDS_CREASE_K=$k PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/b1/lean_build.py rough $d > $d.log 2>&1
  A="$A c$n+n=$d"; done; done
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/b1/out5
node /tmp/wp/b1/page_draw.mjs --out /tmp/wp/b1/out5 $A > /tmp/wp/b1/out5.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/b1/out5.log
cd /tmp/wp/b1 && rm -f tab5.txt && PYTHONDONTWRITEBYTECODE=1 nice -n 5 python3 tab.py out5 tab5.txt
for f in c/*_k[123]; do echo "$f normal $(stat -c %s $f/rough_sheet_normal.png) B"; done > sizes5.txt
touch two.done
