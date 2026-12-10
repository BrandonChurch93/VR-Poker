#!/bin/bash
# hf4.sh: the hem on the film page fed from /tmp (a read): frame 833 with the lip 0.06, 0.28, 0.18, 0.18; frame 1500 as it stands and two forms; all put back
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -f /tmp/wp/hemr/hf4.done; rm -rf /tmp/wp/hemr/of4_833 /tmp/wp/hemr/of4_1500; c=/tmp/wp/hemr/cf
node /tmp/wp/b1/page_draw_film.mjs --out /tmp/wp/hemr/of4_833 u_06_28_18_18=$c/u_06_28_18_18 > /tmp/wp/hemr/of4_833.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/of4_833.log
(cd /tmp/wp/hemr && rm -f tf4_833.txt && PYTHONDONTWRITEBYTECODE=1 nice -n 5 python3 hemtab.py of4_833 tf4_833.txt)
node /tmp/wp/b1/page_draw_film.mjs --frame 1500 --out /tmp/wp/hemr/of4_1500 u_08_30_18_18=$c/u_08_30_18_18 u_06_28_18_18=$c/u_06_28_18_18 > /tmp/wp/hemr/of4_1500.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> /tmp/wp/hemr/of4_1500.log
(cd /tmp/wp/hemr && PYTHONDONTWRITEBYTECODE=1 nice -n 5 python3 fN.py 1500 of4_1500 as_it_stands u_08_30_18_18 u_06_28_18_18 > tf4_1500.txt 2>&1)
touch /tmp/wp/hemr/hf4.done
