#!/bin/bash
# frw4_read.sh TIER: frw3_read.sh on the stills of frw4.sh (the bell narrower; as_it_stands of this run is the control), then frw4_tab.py.
t=$1; cd /tmp/wp/thr2; R=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); Lf=$(grep "^left, whole" lines400.txt | cut -d'|' -f2); A=(); B=()
for n in as_it_stands w040 w036; do A+=("ofr4_$t/$n.png|$t $n right|$R|225|0.61|0.86" "ofr4_$t/$n.png|$t $n left|$Lf|225|0.60|0.85"); B+=("ofr4_$t/$n.png" "$t $n"); done
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 cloth_rows.py read "${A[@]}" > t_frw4_rows_$t.txt 2>&1
{ PYTHONDONTWRITEBYTECODE=1 python3 cr_sum.py t_frw4_rows_$t.txt; PYTHONDONTWRITEBYTECODE=1 python3 cr_sides.py t_frw4_rows_$t.txt; } > t_frw4_sum_$t.txt 2>&1
rm -f t_frw4_${t}_rows.txt
for n in as_it_stands w040 w036; do PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 hem_rows.py "ofr4_$t/$n.png|$t $n left|$Lf|225" "ofr4_$t/$n.png|$t $n right|$R|225" --rows >> t_frw4_${t}_rows.txt 2>&1; done
PYTHONDONTWRITEBYTECODE=1 python3 trg_abs.py t_frw4_${t}_rows.txt > t_frw4_${t}_hem.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 thread_colour_bars.py "${B[@]}" > t_frw4_t2_$t.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 python3 frw4_tab.py $t > t_frw4_tab_$t.txt 2>&1
rm -rf __pycache__
