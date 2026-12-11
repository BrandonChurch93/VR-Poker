#!/bin/bash
# frw2_read.sh: frw_read.sh's read and the hem's (hem_rows.py --rows, trg_abs.py) on the stills of frw2.sh (film, depths 0.80 and 0.95;
# as_it_stands of this run is read again as the control against the first run's print). Then frw_tab.py's table for the two depths.
t=film; cd /tmp/wp/thr2; R=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); Lf=$(grep "^left, whole" lines400.txt | cut -d'|' -f2); A=()
for n in as_it_stands f080 f095; do A+=("ofr2_$t/$n.png|$t $n right|$R|225|0.61|0.86" "ofr2_$t/$n.png|$t $n left|$Lf|225|0.60|0.85"); done
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 cloth_rows.py read "${A[@]}" > t_frw2_rows_$t.txt 2>&1
{ PYTHONDONTWRITEBYTECODE=1 python3 cr_sum.py t_frw2_rows_$t.txt; PYTHONDONTWRITEBYTECODE=1 python3 cr_sides.py t_frw2_rows_$t.txt; } > t_frw2_sum_$t.txt 2>&1
rm -f t_frw2_${t}_rows.txt
for n in as_it_stands f080 f095; do PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 hem_rows.py "ofr2_$t/$n.png|$t $n left|$Lf|225" "ofr2_$t/$n.png|$t $n right|$R|225" --rows >> t_frw2_${t}_rows.txt 2>&1; done
PYTHONDONTWRITEBYTECODE=1 python3 trg_abs.py t_frw2_${t}_rows.txt > t_frw2_${t}_hem.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 python3 frw2_tab.py > t_frw2_tab_$t.txt 2>&1
rm -rf __pycache__
