#!/bin/bash
# hf.sh: on the film page (a read): the hem's three rings keeping a half and a quarter of their lean along the arm, with two lips, at frame 833, then 400 and 1500
cd /tmp/wp/hemr; rm -f hf.done hf833.done; A=""
for s in 0.5_06_22_15_15 0.5_06_18_12_12 0.25_06_18_12_12; do k=${s%%_*}; n=${s#*_}; A="$A k${k}_$n=/tmp/wp/hemr/cf/u_$n+lean$k"; done
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr
N="as_it_stands $(echo $A | tr ' ' '\n' | cut -d= -f1 | tr '\n' ' ') after_all_back"
for f in 833 400 1500; do rm -rf $H/of_$f; node $H/parts2.mjs film $f $H/of_$f $A > $H/of_$f.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/of_$f.log
  cd $H
  if [ $f = 833 ]; then rm -f tf_833.txt; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 hemtab.py of_833 tf_833.txt; else PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 fN.py $f of_$f $N > tf_$f.txt 2>&1; fi
  PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py of_$f/as_it_stands.png of_$f/after_all_back.png 2>&1 | tail -n 1 | cut -c1-70 >> of_$f.log
  touch hf$f.done; cd /home/user/workspace/VR-Poker; done
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null
touch /tmp/wp/hemr/hf.done
