#!/bin/bash
# hv.sh: on both pages (a read): the lamps on the colour picture with the material's other answers off (parts9.mjs), frame 833; read by the bar's tool with the edge kept (fit_tab2.py)
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hv.done $H/hv_rough.done
for t in rough film; do rm -rf $H/ov_$t; node $H/parts9.mjs $t 833 $H/ov_$t > $H/ov_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/ov_$t.log
  cd $H; for n in after_all_back shine matte matte_m; do echo "$n: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ov_$t/as_it_stands.png ov_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)" >> ov_$t.log; done
  [ $t = rough ] && { FITDIR=ov_ TIERS=rough PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fit_tab2.py shine matte matte_m > t_matte_rough.txt 2>&1; touch $H/hv_rough.done; }
  cd /home/user/workspace/VR-Poker; done
cd $H; FITDIR=ov_ PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fit_tab2.py after_all_back shine matte matte_m > t_matte.txt 2>&1
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null; rm -f $H/fit_*.npy
touch $H/hv.done
