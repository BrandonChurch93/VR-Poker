#!/bin/bash
# h6.sh: the hem on the rough page fed from /tmp (a read) at two other frames of the same take: 400 (both hands at rest) and 1500
cd /tmp/wp/hemr; rm -f h6.done; A="u_08_30_18_18=/tmp/wp/hemr/c/u_08_30_18_18 u_06_28_18_18=/tmp/wp/hemr/c/u_06_28_18_18"
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive
for f in 400 1500; do rm -rf /tmp/wp/hemr/o6_$f
  node /tmp/wp/b1/page_draw.mjs --frame $f --out /tmp/wp/hemr/o6_$f $A > /tmp/wp/hemr/o6_$f.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/o6_$f.log; done
touch /tmp/wp/hemr/h6.done
