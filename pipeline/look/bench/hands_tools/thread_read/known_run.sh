#!/bin/bash
# known_run.sh TAG STILL LINESFILE SIDE W NAME: B6122 (3). known_tools.sh made general: the same 22 copies of known.py from one kept still, each read
# by hem_rows.py (the old tool), by hem_rows_f.py with THIS still's own as-it-stands lay kept in fitk_TAG (the kept lay) and by hem_rows_g.py with
# HEM_ZERO=sub (the one rule), each through trg_abs.py, and removed. The as-it-stands reads of the still by the three files go to t_known_as_TAG.txt,
# known.py's own print (the control) to t_known_TAG.txt, the tools' prints to t_known_tools_TAG.txt. One process at a time.
cd /tmp/wp/thr2; TAG=$1; ST=$2; LN=$3; SIDE=$4; W=$5; NM=$6
R0=$(grep "^$SIDE, whole" $LN | cut -d'|' -f2); PY="env PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3"
mkdir -p known fitk_$TAG; O=t_known_tools_$TAG.txt; : > $O; AS=t_known_as_$TAG.txt
A0="$ST|$NM as it stands $SIDE|$R0|$W"
$PY hem_rows.py "$A0" --rows > known/r0.txt 2>&1; echo "tool: $($PY trg_abs.py known/r0.txt 2>&1 | head -1)" > $AS
HEM_FIT_MODE=save HEM_FIT_DIR=/tmp/wp/thr2/fitk_$TAG $PY hem_rows_f.py "$A0" --rows > known/r0.txt 2>&1; echo "kept: $($PY trg_abs.py known/r0.txt 2>&1 | head -1)" >> $AS
HEM_ZERO=sub $PY hem_rows_g.py "$A0" --rows > known/r0.txt 2>&1; echo "rule: $($PY trg_abs.py known/r0.txt 2>&1 | head -1)" >> $AS
rm -f known/r0.txt
$PY known.py "$ST|$NM $SIDE, as it stands|$R0|$W" > t_known_$TAG.txt 2> t_known_$TAG.err
for ci in $(seq 0 21); do
  ONLY=$ci $PY known.py "$ST|$NM $SIDE, as it stands|$R0|$W" 2>&1 | grep "^KEPT" >> $O
  f=known/c$ci.png; A="$f|$NM copy$ci $SIDE|$R0|$W"
  $PY hem_rows.py "$A" --rows > known/r_tool.txt 2>&1; echo "  tool: $($PY trg_abs.py known/r_tool.txt 2>&1 | head -1)" >> $O
  HEM_FIT_DIR=/tmp/wp/thr2/fitk_$TAG $PY hem_rows_f.py "$A" --rows > known/r_kept.txt 2>&1; echo "  kept: $($PY trg_abs.py known/r_kept.txt 2>&1 | head -1)" >> $O
  HEM_ZERO=sub $PY hem_rows_g.py "$A" --rows > known/r_rule.txt 2>&1; echo "  rule: $($PY trg_abs.py known/r_rule.txt 2>&1 | head -1)" >> $O
  rm -f $f known/r_*.txt
done
rm -rf __pycache__; touch known_$TAG.done
