#!/bin/bash
# hb6.sh (run under the name hb.sh, a slip: see the read): on both pages (a read): the cuff's material parts not yet read for the tiers' gap (shade picture, bend, roughness picture, metalness, room's light), frame 833
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hb.done $H/hb_rough.done $H/hb_film.done
for t in rough film; do rm -rf $H/ob_$t; node $H/parts6.mjs $t 833 $H/ob_$t > $H/ob_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/ob_$t.log
  cd $H; rm -f t6_$t.txt t6l_$t.txt; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 hemtab.py ob_$t t6_$t.txt
  N=$(ls ob_$t | sed 's/\.png$//' | tr '\n' ' '); PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 lum.py ob_$t $N > t6l_$t.txt 2>&1
  for n in $N; do [ $n = as_it_stands ] || echo "$n: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ob_$t/as_it_stands.png ob_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)" >> ob_$t.log; done
  touch $H/hb_$t.done; cd /home/user/workspace/VR-Poker; done
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null
touch $H/hb.done
