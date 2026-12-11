#!/bin/bash
# frw5_read.sh TIER: frw3_read.sh on the stills of frw5.sh (the thread narrower; as_it_stands and h232 of this run are the controls), then frw5_tab.py.
t=$1; cd /tmp/wp/thr2; R=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); Lf=$(grep "^left, whole" lines400.txt | cut -d'|' -f2); A=(); B=()
for n in as_it_stands h232 h212 h202; do A+=("ofr5_$t/$n.png|$t $n right|$R|225|0.61|0.86" "ofr5_$t/$n.png|$t $n left|$Lf|225|0.60|0.85"); B+=("ofr5_$t/$n.png" "$t $n"); done
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 cloth_rows.py read "${A[@]}" > t_frw5_rows_$t.txt 2>&1
{ PYTHONDONTWRITEBYTECODE=1 python3 cr_sum.py t_frw5_rows_$t.txt; PYTHONDONTWRITEBYTECODE=1 python3 cr_sides.py t_frw5_rows_$t.txt; } > t_frw5_sum_$t.txt 2>&1
rm -f t_frw5_${t}_rows.txt
for n in as_it_stands h232 h212 h202; do PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 hem_rows.py "ofr5_$t/$n.png|$t $n left|$Lf|225" "ofr5_$t/$n.png|$t $n right|$R|225" --rows >> t_frw5_${t}_rows.txt 2>&1; done
PYTHONDONTWRITEBYTECODE=1 python3 trg_abs.py t_frw5_${t}_rows.txt > t_frw5_${t}_hem.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 thread_colour_bars.py "${B[@]}" > t_frw5_t2_$t.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 python3 frw5_tab.py $t > t_frw5_tab_$t.txt 2>&1
rm -rf __pycache__
