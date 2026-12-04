#!/bin/bash
# the reads of a trial head for the cheeks: bash pipeline/blender/look/trials/rd.sh <tag>
. pipeline/blender/look/trials/mixes.sh; G=out/work/h10/$1/sal-head.film.glb
python3 pipeline/blender/look/trials/undereye.py $G "rest:$R" "W:$W" "X:$X" "C:$C" "S:$S" --view=0,0.139,0.990 | tail -n +2
python3 pipeline/blender/look/trials/fold.py $G "W:$W" "X:$X" "C:$C" | grep -E "^  [WXC]:|folds in the box" | sed -E 's/stretch of the whole mix: all moved skin //; s/; triangles in the box.*//'
python3 pipeline/blender/look/trials/stretch_where.py $G cheekSquintLeft cheekSquintRight 2>/dev/null | grep -iE "p99" | cut -c1-150
