#!/bin/bash
# h2.sh: the hem on the rough page fed from /tmp (a read): the old rim out, a pale lip in two steps (top row a; the face's two rows b, c)
cd /tmp/wp/hemr; rm -f h2.done; A=""
mk(){ n=$1; lip=$2; d=/tmp/wp/hemr/c/$n; [ -f $d/rough_sheet_colour.png ] || HANDS_HEM_RIM=0 HANDS_HEM_LIP=$lip PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py rough $d > $d.log 2>&1; A="$A $n=$d"; }
for a in 25 28 31; do for bc in $a,12 $a,18 18,18 20,12 15,15; do b=${bc%,*}; c=${bc#*,}
  mk s_${a}_${b}_${c} 0.1899:0,0.1900:0.$a,0.1920:0.$a,0.19201:0.$b,0.1940:0.$b,0.19401:0.$c,0.1960:0.$c,0.19601:0; done; done
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/hemr/o2
node /tmp/wp/b1/page_draw.mjs --out /tmp/wp/hemr/o2 $A > /tmp/wp/hemr/o2.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/o2.log
cd /tmp/wp/hemr && rm -f t2.txt && nice -n 5 python3 hemtab.py o2 t2.txt
touch h2.done
