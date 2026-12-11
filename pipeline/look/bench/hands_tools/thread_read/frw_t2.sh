#!/bin/bash
# frw_t2.sh: thread_colour_bars.py (the bars' own measure and boxes, frame 400) on the stills of frw.sh and frw2.sh; as_it_stands is the control.
cd /tmp/wp/thr2
for t in rough film; do A=(); for n in as_it_stands f035 f050 f065; do A+=("ofr_$t/$n.png" "$t $n"); done
 [ $t = film ] && [ -f ofr2_film/f095.png ] && A+=("ofr2_film/f080.png" "film f080" "ofr2_film/f095.png" "film f095")
 PYTHONDONTWRITEBYTECODE=1 nice -n 19 python3 thread_colour_bars.py "${A[@]}"; done > t_frw_t2.txt 2>&1
rm -rf __pycache__
