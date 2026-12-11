#!/bin/bash
# sw_read.sh: no draw. (SW1) on the page's corners of the build; (SW2), (SW6) on the build's still and on the standing tree's kept still, each by
# skew_read.py as it stands (the old tool, hem_rows.py) and by its copy that calls hem_rows_g.py with HEM_ZERO=sub (the one rule, a candidate).
S=/tmp/wp/seam; T=/tmp/wp/thr2; cd $S; export PYTHONDONTWRITEBYTECODE=1
{ echo "the page's corners, the standing tree (hemr's dump), hem's edge v 0.1880"; cat $T/t_ring_thirds.txt; echo "the page's corners, the standing tree, the flat ring v 0.1860 (the null, the bar)"; cat $T/t_ring_thirds_null.txt
  echo "the page's corners, the build, hem's edge v 0.1880"; DUMP_DIR=$S/dp_build python3 ring_thirds_d.py; echo "the page's corners, the build, the flat ring v 0.1860"; DUMP_DIR=$S/dp_build python3 ring_thirds_d.py 0.1860; } > t_sw1.txt 2>&1
for t in rough film; do
  mkdir -p st_$t; [ -e st_$t/as_it_stands.png ] || ln -s $T/of_$t/as_it_stands.png st_$t/as_it_stands.png
  for w in st os; do
    python3 $T/skew_read.py $S/${w}_$t as_it_stands > t_skew_${w}_$t.txt 2>&1
    HEM_ZERO=sub python3 skew_read_g.py $S/${w}_$t as_it_stands > t_skewg_${w}_$t.txt 2>&1
  done
done
{ for t in rough film; do for w in st os; do echo "$t $([ $w = st ] && echo standing || echo build), by the old tool:"; python3 $T/skew_lag.py ${w}_$t/raw_as_it_stands.txt; echo "$t $([ $w = st ] && echo standing || echo build), by the one rule:"; python3 $T/skew_lag.py ${w}_$t/rawg_as_it_stands.txt; done; done; } > t_sw2.txt 2>&1
rm -rf __pycache__ $T/__pycache__; touch sw_read.done
