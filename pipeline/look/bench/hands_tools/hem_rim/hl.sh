#!/bin/bash
# hl.sh: on the rough page (a read): the hem's three rings keeping a half and a quarter of their lean along the arm, with three lips, at frames 833, 400, 1500
cd /tmp/wp/hemr; rm -f hl.done; A=""
for q in 06,22,15,15; do IFS=',' read -r z a b c <<< "$q"; n=u_${z}_${a}_${b}_${c}; d=/tmp/wp/hemr/c/$n
  [ -d $d ] || HANDS_HEM_RIM=0 HANDS_HEM_LIP=0.1879:0,0.1880:0.$z,0.1900:0.$z,0.19001:0.$a,0.1920:0.$a,0.19201:0.$b,0.1940:0.$b,0.19401:0.$c,0.1960:0.$c,0.19601:0 PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py rough $d > $d.log 2>&1; done
for k in 0.5 0.25; do for n in 06_28_18_18 06_22_15_15 06_18_12_12; do A="$A k${k}_$n=/tmp/wp/hemr/c/u_$n+lean$k"; done; done
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr
for f in 833 400 1500; do rm -rf $H/ol_$f; node $H/parts2.mjs rough $f $H/ol_$f $A > $H/ol_$f.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/ol_$f.log; done
cd $H; rm -f tl_833.txt; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 hemtab.py ol_833 tl_833.txt
N="as_it_stands $(echo $A | tr ' ' '\n' | cut -d= -f1 | tr '\n' ' ') after_all_back"
PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fN.py 400 ol_400 $N > tl_400.txt 2>&1; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fN.py 1500 ol_1500 $N > tl_1500.txt 2>&1
for f in 833 400 1500; do PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ol_$f/as_it_stands.png ol_$f/after_all_back.png 2>&1 | tail -1 | cut -c1-70 >> ol_$f.log; done
touch hl.done
