#!/bin/bash
# frw3_read.sh TIER: frw_read.sh's read, the hem's (hem_rows.py --rows, trg_abs.py) and the bars' own tool (thread_colour_bars.py) on the
# stills of frw3.sh (as_it_stands of this run is the control), then frw3_tab.py's table.
t=$1; cd /tmp/wp/thr2; R=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); Lf=$(grep "^left, whole" lines400.txt | cut -d'|' -f2); A=(); B=()
for n in as_it_stands t015 t025; do A+=("ofr3_$t/$n.png|$t $n right|$R|225|0.61|0.86" "ofr3_$t/$n.png|$t $n left|$Lf|225|0.60|0.85"); B+=("ofr3_$t/$n.png" "$t $n"); done
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 cloth_rows.py read "${A[@]}" > t_frw3_rows_$t.txt 2>&1
{ PYTHONDONTWRITEBYTECODE=1 python3 cr_sum.py t_frw3_rows_$t.txt; PYTHONDONTWRITEBYTECODE=1 python3 cr_sides.py t_frw3_rows_$t.txt; } > t_frw3_sum_$t.txt 2>&1
rm -f t_frw3_${t}_rows.txt
for n in as_it_stands t015 t025; do PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 hem_rows.py "ofr3_$t/$n.png|$t $n left|$Lf|225" "ofr3_$t/$n.png|$t $n right|$R|225" --rows >> t_frw3_${t}_rows.txt 2>&1; done
PYTHONDONTWRITEBYTECODE=1 python3 trg_abs.py t_frw3_${t}_rows.txt > t_frw3_${t}_hem.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 thread_colour_bars.py "${B[@]}" > t_frw3_t2_$t.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 python3 frw3_tab.py $t > t_frw3_tab_$t.txt 2>&1
rm -rf __pycache__
