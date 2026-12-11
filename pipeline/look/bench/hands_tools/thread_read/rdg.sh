#!/bin/bash
# rdg.sh: what the dark columns along a row ARE (row_own.py's dumps, then row_dips.py's read) on the stills of frw6.sh, both tiers, frame 400:
# as it stands (control: must give t_row_dips.txt's own numbers for ours back) and the three shares of the fifth way. No draw.
cd /tmp/wp/thr2; rm -rf rdg; mkdir -p rdg
for n in as_it_stands g008 g015 g025; do mkdir -p rdg/$n
  for st in middle first last; do f=row_prof_$st.json; [ $st = middle ] && f=row_prof.json
    ROW_OWN_STRETCH=$st ROW_OWN_DUMP=/tmp/wp/thr2/rdg/$n/$f PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 row_own.py "/tmp/wp/thr2/ofr6_%s/$n.png" > rdg/$n/t_$st.txt 2>&1
  done
  PYTHONDONTWRITEBYTECODE=1 python3 row_dips_d.py /tmp/wp/thr2/rdg/$n > t_frw6_dips_$n.txt 2>&1
done
rm -rf __pycache__; touch rdg.done
