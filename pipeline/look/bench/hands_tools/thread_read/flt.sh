#!/bin/bash
# flt.sh TIER: the rows' skew with the script's wave out of the seam's rings, frame 400, a page fed from /tmp (a read, B5780 (2); no bar
# called MET). Stills: as it stands; null (a slide of nothing); flat (the whole slide of flat_TIER.json); after all put back.
t=$1; T=/tmp/wp/thr2; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -f $T/flt_$t.done; rm -rf $T/of_$t
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/of_$t.log
node $T/parts3.mjs $t 400 $T/of_$t null=-+flat0 flat=-+flat1 >> $T/of_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/of_$t.log
cd $T; { echo "the same draw twice: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py of_$t/as_it_stands.png of_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "the null against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py of_$t/as_it_stands.png of_$t/null.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "this draw against the hem parts read's (as it stands): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py of_$t/as_it_stands.png oh_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "flat against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py of_$t/as_it_stands.png of_$t/flat.png 2>&1 | tail -n 1 | cut -c1-90)"; } > t_flt_$t.txt
rm -rf $T/__pycache__; touch flt_$t.done
