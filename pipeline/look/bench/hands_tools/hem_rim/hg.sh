#!/bin/bash
# hg.sh: on the film page (a read): the film cuff's own parts off one at a time at frame 833, to part what holds the tiers' gap in the rim
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hg.done
until [ -f $H/hf.done ]; do sleep 5; done
rm -rf $H/og_833; node $H/parts3.mjs film 833 $H/og_833 > $H/og_833.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/og_833.log
cd $H; rm -f tg_833.txt; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 hemtab.py og_833 tg_833.txt
PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py og_833/as_it_stands.png og_833/after_all_back.png 2>&1 | tail -n 1 | cut -c1-70 >> og_833.log
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null
touch $H/hg.done
