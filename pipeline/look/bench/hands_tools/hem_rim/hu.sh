#!/bin/bash
# hu.sh: the film page: the cuff's colour picture drawn with no light on it at strength 0.5 (the rough page's stills are hu1.sh's), frame 833;
# then both tiers read by the bar's tool with the edge kept from each tier's frame as it stands (fit_tab2.py)
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hu.done
rm -rf $H/ou_film; node $H/parts8.mjs film 833 $H/ou_film 0.5 > $H/ou_film.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/ou_film.log
cd $H; for n in after_all_back unlit_0p5; do echo "$n: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py ou_film/as_it_stands.png ou_film/$n.png 2>&1 | tail -n 1 | cut -c1-110)" >> ou_film.log; done
FITDIR=ou_ PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fit_tab2.py unlit_0p5 > t_unlit.txt 2>&1
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null; rm -f $H/fit_*.npy
touch $H/hu.done
