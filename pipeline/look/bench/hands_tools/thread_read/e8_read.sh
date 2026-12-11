#!/bin/bash
# e8_read.sh X TIER: the seventh way's own reads (frw8_read.sh, frw8_more.sh, word for word but for the names) on the stills of e8.sh X, with the
# hem's lines moved by lines_way.py (lines400_9X.txt). Added: the kept lay is this tip's OWN as it stands (fitd9X_TIER, saved here), the one rule's
# print (HEM_ZERO=sub) beside the tool's, and this tip's as it stands against the standing tree's kept still by the tool as it stands. No draw.
X=$1; t=$2; cd /tmp/wp/thr2; LN=lines400_9$X.txt; O=ofr9${X}_$t; P=t_e8${X}; rm -f e8_read_${X}_$t.done
[ -s $LN ] || PYTHONDONTWRITEBYTECODE=1 python3 lines_way.py op9${X}_rough > $LN
for f in hem_near strip_sides; do sed "s#lines400.txt#$LN#g; s#fitd_%s#fitd9${X}_%s#g" $f.py > ${f}_9$X.py; done
sed "s#t_frw8_#${P}_#g" frw8_tab.py > e8${X}_tab.py
R=$(grep "^right, whole" $LN | cut -d'|' -f2); Lf=$(grep "^left, whole" $LN | cut -d'|' -f2); A=(); B=()
R0=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); L0=$(grep "^left, whole" lines400.txt | cut -d'|' -f2)
for n in as_it_stands d008; do A+=("$O/$n.png|$t $n right|$R|225|0.61|0.86" "$O/$n.png|$t $n left|$Lf|225|0.60|0.85"); B+=("$O/$n.png" "$t $n"); done
PY="env PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3"
$PY cloth_rows.py read "${A[@]}" > ${P}_rows_$t.txt 2>&1
{ $PY cr_sum.py ${P}_rows_$t.txt; $PY cr_sides.py ${P}_rows_$t.txt; } > ${P}_sum_$t.txt 2>&1
rm -f ${P}_${t}_rows.txt ${P}_${t}_frozen_rows.txt ${P}_${t}_zsub_rows.txt; mkdir -p fitd9${X}_$t
for n in as_it_stands d008; do $PY hem_rows.py "$O/$n.png|$t $n left|$Lf|225" "$O/$n.png|$t $n right|$R|225" --rows >> ${P}_${t}_rows.txt 2>&1; done
$PY trg_abs.py ${P}_${t}_rows.txt > ${P}_${t}_hem.txt 2>&1
HEM_FIT_DIR=/tmp/wp/thr2/fitd9${X}_$t HEM_FIT_MODE=save $PY hem_rows_f.py "$O/as_it_stands.png|$t as_it_stands left|$Lf|225" "$O/as_it_stands.png|$t as_it_stands right|$R|225" --rows > ${P}_${t}_fitsave.txt 2>&1
for n in as_it_stands d008; do HEM_FIT_DIR=/tmp/wp/thr2/fitd9${X}_$t $PY hem_rows_f.py "$O/$n.png|$t $n left|$Lf|225" "$O/$n.png|$t $n right|$R|225" --rows >> ${P}_${t}_frozen_rows.txt 2>&1; done
$PY trg_abs.py ${P}_${t}_frozen_rows.txt > ${P}_${t}_frozen_hem.txt 2>&1
for n in as_it_stands d008; do HEM_ZERO=sub $PY hem_rows_g.py "$O/$n.png|$t $n left|$Lf|225" "$O/$n.png|$t $n right|$R|225" --rows >> ${P}_${t}_zsub_rows.txt 2>&1; done
$PY trg_abs.py ${P}_${t}_zsub_rows.txt > ${P}_${t}_zsub_hem.txt 2>&1
# the standing tree's kept still, by the tool as it stands and by the one rule, with the standing lines (control: the recorded numbers)
rm -f ${P}_${t}_std_rows.txt ${P}_${t}_std_zsub_rows.txt
$PY hem_rows.py "ofr8_$t/as_it_stands.png|$t standing left|$L0|225" "ofr8_$t/as_it_stands.png|$t standing right|$R0|225" --rows >> ${P}_${t}_std_rows.txt 2>&1
HEM_ZERO=sub $PY hem_rows_g.py "ofr8_$t/as_it_stands.png|$t standing left|$L0|225" "ofr8_$t/as_it_stands.png|$t standing right|$R0|225" --rows >> ${P}_${t}_std_zsub_rows.txt 2>&1
{ echo "by the tool as it stands:"; $PY trg_abs.py ${P}_${t}_std_rows.txt; echo "by the one rule:"; $PY trg_abs.py ${P}_${t}_std_zsub_rows.txt; } > ${P}_${t}_std_hem.txt 2>&1
$PY thread_colour_bars.py "${B[@]}" > ${P}_t2_$t.txt 2>&1
{ echo "$t d008 against as it stands (this tip):"; $PY hem_near_9$X.py $O/as_it_stands.png $O/d008.png; } > ${P}_${t}_hem_near.txt 2>&1
{ echo "$t d008 against as it stands (this tip), the kept lay this tip's own:"; $PY strip_sides_9$X.py $O/as_it_stands.png $O/d008.png; } > ${P}_${t}_strip_sides.txt 2>&1
$PY cloth_hue.py "${A[@]}" > ${P}_hue_$t.txt 2>&1
$PY row_width_page.py "${A[@]}" > ${P}_width_$t.txt 2>&1
$PY e8${X}_tab.py $t > ${P}_tab_$t.txt 2>&1
rm -rf __pycache__; touch e8_read_${X}_$t.done
