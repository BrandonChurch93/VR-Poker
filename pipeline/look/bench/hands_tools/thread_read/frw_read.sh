#!/bin/bash
# frw_read.sh TIER: cloth_rows.py read on the stills of frw.sh (both cuffs, the parts of parts_taken.txt), then cr_sum.py and cr_sides.py
t=$1; cd /tmp/wp/thr2; R=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); Lf=$(grep "^left, whole" lines400.txt | cut -d'|' -f2); A=()
for n in as_it_stands f035 f050 f065; do A+=("ofr_$t/$n.png|$t $n right|$R|225|0.61|0.86" "ofr_$t/$n.png|$t $n left|$Lf|225|0.60|0.85"); done
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 cloth_rows.py read "${A[@]}" > t_frw_rows_$t.txt 2>&1
{ PYTHONDONTWRITEBYTECODE=1 python3 cr_sum.py t_frw_rows_$t.txt; PYTHONDONTWRITEBYTECODE=1 python3 cr_sides.py t_frw_rows_$t.txt; } > t_frw_sum_$t.txt 2>&1
