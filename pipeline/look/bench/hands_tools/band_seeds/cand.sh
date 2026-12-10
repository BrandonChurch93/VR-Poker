#!/bin/bash
# cand.sh cu,cv,k,cu2,cv2,k2[,gain] ...: each candidate's pictures made outside Blender from the standing source with the leaning field (lean_build.py), into /tmp/wp/b1/c/NAME
for c in "$@"; do n=$(echo $c | tr ',' '_' | tr '-' 'm'); IFS=',' read -r a b k a2 b2 k2 g <<< "$c"
  [ -f /tmp/wp/b1/c/$n/rough_sheet_colour.png ] || HANDS_BROAD_WAY=$a,$b,$k,$a2,$b2,$k2 HANDS_BROAD_GAIN=${g:-1.0} PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/q/tex.py /tmp/wp/b1/lean_build.py rough /tmp/wp/b1/c/$n > /tmp/wp/b1/c/$n.log 2>&1
done
