#!/bin/bash
# h3.sh: the hem on the rough page fed from /tmp (a read): the old rim out, a pale lip in four steps (rows 655, 654, 653, 652 of the rough sheet)
cd /tmp/wp/hemr; rm -f h3.done; A=""
mk(){ n=$1; lip=$2; d=/tmp/wp/hemr/c/$n; [ -f $d/rough_sheet_colour.png ] || HANDS_HEM_RIM=0 HANDS_HEM_LIP=$lip PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py rough $d > $d.log 2>&1; A="$A $n=$d"; }
for q in 12,28,18,18 12,28,22,15 15,28,20,15 10,30,20,16 14,27,22,16 12,28,25,12 00,28,22,15 15,30,18,18 08,28,18,18 12,26,20,18; do IFS=',' read -r z a b c <<< "$q"
  mk u_${z}_${a}_${b}_${c} 0.1879:0,0.1880:0.$z,0.1900:0.$z,0.19001:0.$a,0.1920:0.$a,0.19201:0.$b,0.1940:0.$b,0.19401:0.$c,0.1960:0.$c,0.19601:0; done
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/hemr/o3
node /tmp/wp/b1/page_draw.mjs --out /tmp/wp/hemr/o3 $A > /tmp/wp/hemr/o3.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/o3.log
cd /tmp/wp/hemr && rm -f t3.txt && nice -n 5 python3 hemtab.py o3 t3.txt
touch h3.done
