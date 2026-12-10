#!/bin/bash
# ha.sh: on both pages (a read): the cuff's pictures read with anisotropy 16 and without mipmaps, frame 833
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/ha.done $H/ha_rough.done
for t in rough film; do rm -rf $H/oa_$t; node $H/parts4.mjs $t 833 $H/oa_$t > $H/oa_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/oa_$t.log
  cd $H; rm -f ta_$t.txt; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 hemtab.py oa_$t ta_$t.txt
  for n in aniso aniso2 nomip after_all_back; do echo "$n: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py oa_$t/as_it_stands.png oa_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)" >> oa_$t.log; done
  touch $H/ha_$t.done; cd /home/user/workspace/VR-Poker; done
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null
touch $H/ha.done
