#!/bin/bash
# hf.sh: the hem on the film page fed from /tmp (a read): the same forms by v in the film's colour picture
cd /tmp/wp/hemr; rm -f hf2.done; A=""
mk(){ n=$1; lip=$2; d=/tmp/wp/hemr/cf/$n; mkdir -p /tmp/wp/hemr/cf; [ -f $d/denim_color.png ] || HANDS_HEM_RIM=0 HANDS_HEM_LIP=$lip PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py film $d > $d.log 2>&1; A="$A $n=$d"; }
for q in 10,28,18,18 08,30,18,18 12,30,18,18 14,28,18,18; do IFS=',' read -r z a b c <<< "$q"
  mk u_${z}_${a}_${b}_${c} 0.1879:0,0.1880:0.$z,0.1900:0.$z,0.19001:0.$a,0.1920:0.$a,0.19201:0.$b,0.1940:0.$b,0.19401:0.$c,0.1960:0.$c,0.19601:0; done
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/hemr/of2
node /tmp/wp/b1/page_draw_film.mjs --out /tmp/wp/hemr/of2 $A > /tmp/wp/hemr/of2.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/of2.log
cd /tmp/wp/hemr && rm -f tf2.txt && nice -n 5 python3 hemtab.py of2 tf2.txt
touch hf2.done
