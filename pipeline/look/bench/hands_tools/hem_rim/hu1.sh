#!/bin/bash
# hu1.sh: the rough page alone, to choose the strength: the cuff's colour picture drawn with no light on it at four strengths, frame 833
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hu1.done
rm -rf $H/ou_rough; node $H/parts8.mjs rough 833 $H/ou_rough 1 0.5 0.25 0.12 > $H/ou_rough_first.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/ou_rough_first.log
cd $H; for n in after_all_back unlit_1 unlit_0p5 unlit_0p25 unlit_0p12; do echo "$n: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ou_rough/as_it_stands.png ou_rough/$n.png 2>&1 | tail -n 1 | cut -c1-110)" >> ou_rough_first.log; done
touch $H/hu1.done
