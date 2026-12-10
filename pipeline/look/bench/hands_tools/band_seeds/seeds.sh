#!/bin/bash
# seeds.sh WAY NAME: the same form of the field with five other seeds of its cells (reads only)
for s in 1 2 3 4 5; do d=/tmp/wp/b1/c/$2_s$s; [ -f $d/rough_sheet_colour.png ] || HANDS_BROAD_WAY=$1 HANDS_BROAD_SEED=$s PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/b1/lean_build.py rough $d > $d.log 2>&1; done
