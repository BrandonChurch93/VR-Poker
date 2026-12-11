#!/bin/bash
# ow.sh: frame 833, rough, a page fed from /tmp (a read, B5780 (2); no bar called MET, no row moved). Stills: as it stands; g1 (the colour
# picture built outside Blender as it stands: must be the page's own, 0 px); g0 (the same with the broad colour field out); after all put back.
T=/tmp/wp/thr2; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/ow_rough
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/ow_rough.log
node $T/parts3.mjs rough 833 $T/ow_rough g1=$T/pic_g1.0 g0=$T/pic_g0.0 >> $T/ow_rough.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/ow_rough.log
cd $T; { echo "the same draw twice: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ow_rough/as_it_stands.png ow_rough/after_all_back.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "the picture built outside, as it stands, against the page's own: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ow_rough/as_it_stands.png ow_rough/g1.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "this draw against the 11:45 AM still: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ow_rough/as_it_stands.png /tmp/wp/st_833/whole_s1987_f0833_rough_2720x1530.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "the broad field out against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ow_rough/as_it_stands.png ow_rough/g0.png 2>&1 | tail -n 1 | cut -c1-90)"; } > t_ow_rough.txt
rm -rf $T/__pycache__ /tmp/wp/rib/__pycache__; touch $T/ow.done
