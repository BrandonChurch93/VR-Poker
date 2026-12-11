#!/bin/bash
# frw8_more.sh TIER: the rest of the sixth way's read on the stills of frw8.sh (no draw): the hem by the KEPT lay (hem_rows_f.py with
# fitd_TIER; control: as it stands by the kept lay gives the free lay's numbers), px that differ near the hem's line, the cloth's hue by
# the rows, the sheet-method width on the page, and (rough alone, or both tiers once film stands) the dark columns along a row.
t=$1; cd /tmp/wp/thr2; R=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); Lf=$(grep "^left, whole" lines400.txt | cut -d'|' -f2); A=()
for n in as_it_stands d008; do A+=("ofr8_$t/$n.png|$t $n right|$R|225|0.61|0.86" "ofr8_$t/$n.png|$t $n left|$Lf|225|0.60|0.85"); done
rm -f t_frw8_${t}_frozen_rows.txt
for n in as_it_stands d008; do HEM_FIT_DIR=/tmp/wp/thr2/fitd_$t PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 hem_rows_f.py "ofr8_$t/$n.png|$t $n left|$Lf|225" "ofr8_$t/$n.png|$t $n right|$R|225" --rows >> t_frw8_${t}_frozen_rows.txt 2>&1; done
PYTHONDONTWRITEBYTECODE=1 python3 trg_abs.py t_frw8_${t}_frozen_rows.txt > t_frw8_${t}_frozen_hem.txt 2>&1
{ echo "$t d008 against as it stands:"; PYTHONDONTWRITEBYTECODE=1 python3 hem_near.py ofr8_$t/as_it_stands.png ofr8_$t/d008.png; } > t_frw8_${t}_hem_near.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 cloth_hue.py "${A[@]}" > t_frw8_hue_$t.txt 2>&1
PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 row_width_page.py "${A[@]}" > t_frw8_width_$t.txt 2>&1
rm -rf __pycache__; touch frw8_more_$t.done
