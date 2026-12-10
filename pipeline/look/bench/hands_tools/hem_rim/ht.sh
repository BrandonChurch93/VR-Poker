#!/bin/bash
# ht.sh: on the rough page (a read): the hem's normals turned and a lighter lip, at frames 400, 833, 1500: does the spread from frame to frame shrink?
cd /tmp/wp/hemr; rm -f ht.done; A=""
for q in 04,14,10,10 06,18,12,12 04,20,14,08 08,24,16,12; do IFS=',' read -r z a b c <<< "$q"; n=u_${z}_${a}_${b}_${c}; d=/tmp/wp/hemr/c/$n
  [ -d $d ] || HANDS_HEM_RIM=0 HANDS_HEM_LIP=0.1879:0,0.1880:0.$z,0.1900:0.$z,0.19001:0.$a,0.1920:0.$a,0.19201:0.$b,0.1940:0.$b,0.19401:0.$c,0.1960:0.$c,0.19601:0 PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py rough $d > $d.log 2>&1
  A="$A t_${z}_${a}_${b}_${c}=$d+turn"; done
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr
for f in 833 400 1500; do rm -rf $H/ot2_$f; node $H/parts2.mjs rough $f $H/ot2_$f t_u0628=$H/c/u_06_28_18_18+turn $A > $H/ot2_$f.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/ot2_$f.log; done
cd $H; rm -f tt2_833.txt; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 hemtab.py ot2_833 tt2_833.txt
N="as_it_stands t_u0628 t_04_14_10_10 t_06_18_12_12 t_04_20_14_08 t_08_24_16_12 after_all_back"
PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fN.py 400 ot2_400 $N > tt2_400.txt 2>&1; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fN.py 1500 ot2_1500 $N > tt2_1500.txt 2>&1
touch ht.done
