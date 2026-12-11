#!/bin/bash
# hz.sh: both pages as they stand at frames 400 and 1500 (a read, parts11.mjs: the same draw twice), then the stitch rows by red less blue
# across the hem on three lines of the right cuff (fN.py's line for that frame and 4 px above and below it; hem_rows.py --rows) and the rows'
# weight in the bar's band for the cuff with the rim over the cloth alone (rows_weight.py). Frame 833 was read by hw.sh.
cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; H=/tmp/wp/hemr; rm -f $H/hz.done
for F in 400 1500; do : > $H/t_rows_$F.txt
  if [ $F = 400 ]; then L='1603,1228.0 1630,1207.0 1657,1195.0 1684,1181.0 1712,1177.0 1739,1178.0 1766,1178.0 1793,1186.5'; else L='1585,1220.0 1612,1198.5 1638,1187.0 1665,1172.0 1692,1168.0 1719,1168.0 1745,1168.0 1772,1175.0'; fi
  for t in rough film; do rm -rf $H/oz_${t}_$F; node $H/parts11.mjs $t $F $H/oz_${t}_$F > $H/oz_${t}_$F.log 2>&1; echo "exit $? changed $(git status --short | wc -l)" >> $H/oz_${t}_$F.log
    PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py $H/oz_${t}_$F/as_it_stands.png $H/oz_${t}_$F/after_all_back.png 2>&1 | tail -n 1 | cut -c1-70 >> $H/oz_${t}_$F.log
    n=1; for dy in -4 0 4; do p=$(for q in $L; do echo "$q" | awk -F, -v d=$dy '{printf "%d,%.1f;", $1, $2 + d}'; done); p=${p%;}
      PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 /tmp/wp/thr2/hem_rows.py "$H/oz_${t}_$F/as_it_stands.png|ours $t $F right, line $n|$p|225" --rows >> $H/t_rows_$F.txt 2>&1; n=$((n+1)); done
  done
  PYTHONDONTWRITEBYTECODE=1 python3 $H/rows_weight.py $H/t_rows_$F.txt > $H/t_rows_weight_$F.txt 2>&1
done
touch $H/hz.done
