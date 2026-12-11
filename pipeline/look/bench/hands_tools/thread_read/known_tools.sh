#!/bin/bash
# known_tools.sh: B6110 (3) by the tools' OWN files. Each of known.py's 22 copies is made again (same lot), read by hem_rows.py (the tool as it stands),
# by hem_rows_f.py with the as-it-stands lay kept in fitd9a2_film (the kept lay) and by hem_rows_g.py with HEM_ZERO=sub (the one rule), each through
# trg_abs.py as every hem print of this row was made, and removed. One process at a time. Print t_known_tools.txt.
cd /tmp/wp/thr2; R0=$(grep "^right, whole" lines400.txt | cut -d'|' -f2); PY="env PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3"; : > t_known_tools.txt
for ci in $(seq 0 21); do
  ONLY=$ci $PY known.py "ofr9a2_film/as_it_stands.png|film right, second draw, as it stands|$R0|225" 2>&1 | grep "^KEPT" >> t_known_tools.txt
  f=known/c$ci.png; A="$f|film copy$ci right|$R0|225"
  $PY hem_rows.py "$A" --rows > known/r_tool.txt 2>&1; echo "  tool: $($PY trg_abs.py known/r_tool.txt 2>&1 | head -1)" >> t_known_tools.txt
  HEM_FIT_DIR=/tmp/wp/thr2/fitd9a2_film $PY hem_rows_f.py "$A" --rows > known/r_kept.txt 2>&1; echo "  kept: $($PY trg_abs.py known/r_kept.txt 2>&1 | head -1)" >> t_known_tools.txt
  HEM_ZERO=sub $PY hem_rows_g.py "$A" --rows > known/r_rule.txt 2>&1; echo "  rule: $($PY trg_abs.py known/r_rule.txt 2>&1 | head -1)" >> t_known_tools.txt
  rm -f $f known/r_*.txt
done
rm -rf __pycache__; touch known_tools.done
