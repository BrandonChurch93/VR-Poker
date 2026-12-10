#!/bin/bash
# h1.sh: the hem on the rough page fed from /tmp (a read): eight forms of the pale rim in the colour picture alone
cd /tmp/wp/hemr; rm -f h1.done; A=""
mk(){ n=$1; rim=$2; lip=$3; d=/tmp/wp/hemr/c/$n; [ -f $d/rough_sheet_colour.png ] || HANDS_HEM_RIM=$rim HANDS_HEM_LIP=$lip PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py rough $d > $d.log 2>&1; A="$A $n=$d"; }
mk B_trial 0.20 0.1892:0,0.1922:0.30,0.1960:0.30,0.19601:0
mk C_r0_190_30 0 0.1899:0,0.1900:0.30,0.1960:0.30,0.19601:0
mk D_r0_192_30 0 0.1919:0,0.1920:0.30,0.1960:0.30,0.19601:0
mk E_r10_192_30 0.10 0.1919:0,0.1920:0.30,0.1960:0.30,0.19601:0
mk F_r0_191_35 0 0.1909:0,0.1910:0.35,0.1960:0.35,0.19601:0
mk G_r0_190_25 0 0.1899:0,0.1900:0.25,0.1960:0.25,0.19601:0
mk H_r0_188_30 0 0.1879:0,0.1880:0.30,0.1960:0.30,0.19601:0
mk I_r0_192_40 0 0.1919:0,0.1920:0.40,0.1960:0.40,0.19601:0
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/hemr/o1
node /tmp/wp/b1/page_draw.mjs --out /tmp/wp/hemr/o1 $A > /tmp/wp/hemr/o1.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/o1.log
cd /tmp/wp/hemr && rm -f t1.txt && nice -n 5 python3 hemtab.py o1 t1.txt
touch h1.done
