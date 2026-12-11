#!/bin/bash
T=/tmp/wp/thr2; rm -f $T/rest_a2.done; $T/tests8.sh a2
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; timeout 280 npx tsx $T/cover_parts.ts > $T/t_e8a2_cover.txt 2>&1; echo "exit $? head $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l)" >> $T/t_e8a2_cover.txt
cd $T; for t in rough film; do PYTHONDONTWRITEBYTECODE=1 python3 proj_read9.py $t op9a2_$t lines400_9a2_c.txt room > t_pr9_a2_$t.txt 2>&1; done
sed "s#/tmp/wp/thr2/lines400.txt#/tmp/wp/thr2/lines400_9a2_c.txt#" hem_rise.py > hem_rise_9a2.py; PYTHONDONTWRITEBYTECODE=1 python3 hem_rise_9a2.py > t_hem_rise_9a2.txt 2>&1; PYTHONDONTWRITEBYTECODE=1 python3 hem_rise_9a.py > t_hem_rise_9a.txt 2>&1
rm -rf __pycache__; touch $T/rest_a2.done
