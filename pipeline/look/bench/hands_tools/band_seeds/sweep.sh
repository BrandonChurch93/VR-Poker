#!/bin/bash
# sweep.sh: the tile's reads of the leaning field over a grid of cells and leans, no draw
cd /tmp/wp/b1; rm -f sweep.done; L=""
for cu in 8 10 12 14 16 18; do for cv in 10 12 14 16 18 20; do for s in 0 1 -1; do
  k=$(( s * cv / 2 )); L="$L $cu,$cv,$k,$((cu/2)),$((cv/2)),$(( s * ((cv/2+1)/2) ))"; done; done; done
echo $L | tr ' ' '\n' | nice -n 10 xargs -P 3 -n 1 /tmp/wp/b1/cand.sh
for c in $L; do n=$(echo $c | tr ',' '_' | tr '-' 'm'); python3 /tmp/wp/b1/sheet.py /tmp/wp/b1/c/$n; done > /tmp/wp/b1/sweep.txt 2>&1
touch sweep.done
