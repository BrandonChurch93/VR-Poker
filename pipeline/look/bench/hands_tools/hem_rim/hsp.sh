#!/bin/bash
# hsp.sh TIER: the dark last 3 px by parts, by stretches of the hem, frame 400, both cuffs (a read, B5780 (2): a page fed from /tmp; no bar
# is called MET on it). Read (b) of B5943 parted the dark on whole lines of the right cuff at frame 833; this asks where along the cuff each
# part holds it. Pictures made outside Blender (tex.py) from hemr's hem_build.py (build_hands.py with the hem's numbers read from the
# environment): "null" with nothing set (must be the standing picture), "shade0" with HANDS_HEM_SHADE_MIX=0. Stills: as it stands; the null
# fed; shade off; turn off (the hem's three rings' normals with nothing along the arm); both off; all put back. Then hem_fixed_seg.py.
t=$1; T=/tmp/wp/thr2; cd $T; rm -f hsp_$t.done; f=$([ $t = film ] && echo denim_color.png || echo rough_sheet_colour.png)
[ -f tc/${t}_hnull/$f ] || PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py $t $T/tc/${t}_hnull > tc/${t}_hnull.log 2>&1
[ -f tc/${t}_shade0/$f ] || HANDS_HEM_SHADE_MIX=0 PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py $t $T/tc/${t}_shade0 > tc/${t}_shade0.log 2>&1
{ echo "the null picture against the standing depth's: $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_hnull/$f tc/${t}_d035/$f | cut -c1-90)"
  echo "the shade0 picture against it: $(PYTHONDONTWRITEBYTECODE=1 python3 trg_null.py tc/${t}_shade0/$f tc/${t}_d035/$f | cut -c1-90)"; } > t_hsp_$t.txt
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/oh_$t
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l)" > $T/oh_$t.log
node /tmp/wp/hemr/parts2.mjs $t 400 $T/oh_$t null=$T/tc/${t}_hnull shade=$T/tc/${t}_shade0 turn=-+turn both=$T/tc/${t}_shade0+turn >> $T/oh_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $T/oh_$t.log
cd $T; { echo "the same draw twice: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py oh_$t/as_it_stands.png oh_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "the null fed against as it stands: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py oh_$t/as_it_stands.png oh_$t/null.png 2>&1 | tail -n 1 | cut -c1-90)"
  echo "this draw against the trough read's (as it stands): $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py oh_$t/as_it_stands.png og_$t/as_it_stands.png 2>&1 | tail -n 1 | cut -c1-90)"; } >> t_hsp_$t.txt
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 hem_fixed_seg.py oh_$t 225 lines400.txt shade turn both after_all_back >> t_hsp_$t.txt 2>&1
rm -rf $T/__pycache__; touch hsp_$t.done
