#!/usr/bin/env bash
# tread2.sh <name> <painted name>: as tread.sh, with the kind's own painted pair (<painted> over <name>), and the sliver and left-gap counts
cd /tmp/hd; n=$1; p=$2
for t in rough film; do for v in laugh laugh_front; do b=$([ $v = laugh ] && echo 617,475,937,693 || echo 670,453,990,671); f=stS/${n}_${t}_$v.png; P="stS/${p}_${t}_$v.png $f"
  echo "$n $t $v: dark $(python3 dark_mo2.py $f $b x | rg -o '[0-9]+ percent' | head -1); top edge $(python3 tongue_edge_rows.py $f $P $b x 2>&1 | rg -o 'step median [0-9]+, greatest [0-9]+'); $(python3 tongue_climb.py $f $P $b x | cut -c4-60); $(python3 sliver.py $f $P $b x | rg -o 'foot [0-9]+ of [0-9]+'); $(python3 left_gap.py $f $P $b x | rg -o '\(median [0-9]+, greatest [0-9]+\)' | tr '\n' ' ')"
done; done
