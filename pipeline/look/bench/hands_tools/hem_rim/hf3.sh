#!/bin/bash
# hf3.sh: the hem on the film page fed from /tmp (a read) at frame 400: as it stands, two forms, all put back
cd /tmp/wp/hemr; rm -f hf3.done; d=/tmp/wp/hemr/cf/u_06_28_18_18
[ -f $d/denim_color.png ] || HANDS_HEM_RIM=0 HANDS_HEM_LIP=0.1879:0,0.1880:0.06,0.1900:0.06,0.19001:0.28,0.1920:0.28,0.19201:0.18,0.1940:0.18,0.19401:0.18,0.1960:0.18,0.19601:0 PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py film $d > $d.log 2>&1
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf /tmp/wp/hemr/of3
node /tmp/wp/b1/page_draw_film.mjs --frame 400 --out /tmp/wp/hemr/of3 u_08_30_18_18=/tmp/wp/hemr/cf/u_08_30_18_18 u_06_28_18_18=$d > /tmp/wp/hemr/of3.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/of3.log
touch /tmp/wp/hemr/hf3.done
