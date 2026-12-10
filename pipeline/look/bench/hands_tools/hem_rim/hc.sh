#!/bin/bash
# hc.sh: on both pages (a read): the cuff's colour picture off, then one plain material the same on both tiers, frame 833; the luma across the hem with no slide (fixprof.py)
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hc.done $H/hc_rough.done
for t in rough film; do rm -rf $H/oc_$t; node $H/parts7.mjs $t 833 $H/oc_$t > $H/oc_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/oc_$t.log
  cd $H; for n in nomap plain after_all_back; do echo "$n: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py oc_$t/as_it_stands.png oc_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)" >> oc_$t.log; done
  touch $H/hc_$t.done; cd /home/user/workspace/VR-Poker; done
cd $H; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fixprof.py oc_rough/as_it_stands.png oc_film/as_it_stands.png oc_rough/nomap.png oc_film/nomap.png oc_rough/plain.png oc_film/plain.png > t_fixprof.txt 2>&1
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null
touch $H/hc.done
