#!/bin/bash
# hp.sh: on both pages (a read): where the tiers' gap lies, in the rim or in the cuff's body; sheen and the men's top lights off, frame 833
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hp.done $H/hp_rough.done $H/hp_film.done
until [ -f $H/ha.done ]; do sleep 5; done
for t in rough film; do rm -rf $H/op_$t; node $H/parts5.mjs $t 833 $H/op_$t > $H/op_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/op_$t.log
  cd $H; rm -f tp_$t.txt tpl_$t.txt; PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 hemtab.py op_$t tp_$t.txt
  N=$(ls op_$t | sed 's/\.png$//' | tr '\n' ' '); PYTHONDONTWRITEBYTECODE=1 nice -n 10 python3 lum.py op_$t $N > tpl_$t.txt 2>&1
  for n in $N; do [ $n = as_it_stands ] || echo "$n: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py op_$t/as_it_stands.png op_$t/$n.png 2>&1 | tail -n 1 | cut -c1-110)" >> op_$t.log; done
  touch $H/hp_$t.done; cd /home/user/workspace/VR-Poker; done
find /tmp/wp/hemr -name __pycache__ -type d -exec rm -rf {} + 2>/dev/null
touch $H/hp.done
