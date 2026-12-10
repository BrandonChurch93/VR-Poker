#!/bin/bash
# hq.sh: both pages as they stand at frame 833 (a read), for the profile across the hem from 0.20 W in to 0.20 W out on both tiers
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hq.done $H/hq_rough.done
for t in rough film; do rm -rf $H/oq_$t; node $H/parts2.mjs $t 833 $H/oq_$t > $H/oq_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/oq_$t.log
  PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py $H/oq_$t/as_it_stands.png $H/oq_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-70 >> $H/oq_$t.log; touch $H/hq_$t.done; done
touch $H/hq.done
