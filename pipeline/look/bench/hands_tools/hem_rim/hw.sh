#!/bin/bash
# hw.sh: both pages as they stand at frame 833 (a read), then the stitch rows by red less blue across the hem on the four lines of the
# right cuff (hem_rows.py --rows, thr_place.py's own tool) and the rows' weight in the bar's band for the cuff (rows_weight.py).
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hw.done
: > $H/t_rows_833.txt
for t in rough film; do rm -rf $H/ow_$t; node $H/parts2.mjs $t 833 $H/ow_$t > $H/ow_$t.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/ow_$t.log
  PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py $H/ow_$t/as_it_stands.png $H/ow_$t/after_all_back.png 2>&1 | tail -n 1 | cut -c1-70 >> $H/ow_$t.log
  n=1; for p in '1502,1190;1685,1130' '1495,1182;1675,1118' '1498,1186;1680,1124' '1500,1192;1683,1127'; do
    PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/thr2/hem_rows.py "$H/ow_$t/as_it_stands.png|ours $t 833 right, line $n|$p|225" --rows >> $H/t_rows_833.txt 2>&1; n=$((n+1)); done
done
PYTHONDONTWRITEBYTECODE=1 python3 $H/rows_weight.py $H/t_rows_833.txt > $H/t_rows_weight_833.txt 2>&1
touch $H/hw.done
