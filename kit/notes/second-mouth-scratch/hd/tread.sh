#!/usr/bin/env bash
# tread.sh <name>: the dark's measure, the tongue's top edge and its climb on the four stills of a kind (painted pair px2 over tx2)
cd /tmp/hd; n=$1
for t in rough film; do for v in laugh laugh_front; do b=$([ $v = laugh ] && echo 617,475,937,693 || echo 670,453,990,671); f=stS/${n}_${t}_$v.png; [ -f $f ] || continue
  echo "$n $t $v: dark $(python3 dark_mo2.py $f $b x | rg -o '[0-9]+ percent' | head -1); top edge $(python3 tongue_edge_rows.py $f stS/px2_${t}_$v.png stS/tx2_${t}_$v.png $b x 2>&1 | rg -o 'step median [0-9]+, greatest [0-9]+'); $(python3 tongue_climb.py $f stS/px2_${t}_$v.png stS/tx2_${t}_$v.png $b x | cut -c4-175)"
done; done
