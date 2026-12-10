#!/bin/bash
# hb.sh: the colour pictures of read (b): the shade under the hem off; the shade and the rim both off (the cuff's plain cloth to the step's foot). /tmp alone.
cd /tmp/wp/hemr; rm -f hb.done
for t in rough film; do d=c; [ $t = film ] && d=cf
  [ -d $d/shade0 ] || HANDS_HEM_SHADE_MIX=0 PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py $t /tmp/wp/hemr/$d/shade0 > $d/shade0.log 2>&1
  [ -d $d/plain0 ] || HANDS_HEM_RIM=0 HANDS_HEM_SHADE_MIX=0 PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/hemr/hem_build.py $t /tmp/wp/hemr/$d/plain0 > $d/plain0.log 2>&1
done; touch hb.done
