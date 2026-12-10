#!/bin/bash
# hy.sh: on both pages (a read): unlit, matte and plain in one run (parts10.mjs), frame 833; then the profile across the hem px by px (prof_tab.py)
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hy.done
for t in rough film; do rm -rf $H/oy_$t; node $H/parts10.mjs $t 833 $H/oy_$t > $H/oy_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/oy_$t.log
  cd $H; for n in after_all_back unlit matte plain; do echo "$n: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py oy_$t/as_it_stands.png oy_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)" >> oy_$t.log; done
  cd /home/user/workspace/VR-Poker; done
cd $H; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 prof_tab.py > t_prof_tab.txt 2>&1
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null; rm -f $H/fit_*.npy
touch $H/hy.done
