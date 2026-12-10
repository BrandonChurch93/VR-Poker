#!/bin/bash
# h5.sh: the hem on the rough page fed from /tmp (a read): the lip that read inside, with the shade under the hem wider or deeper, both cuffs read
cd /tmp/wp/hemr; rm -f h5.done; A=""
LIP=0.1879:0,0.1880:0.06,0.1900:0.06,0.19001:0.28,0.1920:0.28,0.19201:0.18,0.1940:0.18,0.19401:0.18,0.1960:0.18,0.19601:0
mk(){ n=$1; d=/tmp/wp/hemr/c/$n; [ -f $d/rough_sheet_colour.png ] || HANDS_HEM_RIM=0 HANDS_HEM_LIP=$LIP HANDS_HEM_SHADE_W=$2 HANDS_HEM_SHADE_MIX=$3 HANDS_HEM_SHADE_OF=$4 HANDS_HEM_SHADE_V=$5 PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py rough $d > $d.log 2>&1; A="$A $n=$d"; }
mk v_std 0.0045 0.90 0.60 0.1968
mk v_w60 0.0060 0.90 0.60 0.1968
mk v_w80 0.0080 0.90 0.60 0.1968
mk v_m97 0.0045 0.97 0.60 0.1968
mk v_of50 0.0045 0.90 0.50 0.1968
mk v_w60_of50 0.0060 0.90 0.50 0.1968
mk v_v1985 0.0045 0.90 0.60 0.1985
mk v_w80_m97 0.0080 0.97 0.60 0.1968
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/hemr/o5
node /tmp/wp/b1/page_draw.mjs --out /tmp/wp/hemr/o5 $A > /tmp/wp/hemr/o5.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/o5.log
cd /tmp/wp/hemr && rm -f t5.txt && nice -n 5 python3 hemtab.py o5 t5.txt
python3 hemtest.py rough c/v_* > s5.txt 2>&1
touch h5.done
