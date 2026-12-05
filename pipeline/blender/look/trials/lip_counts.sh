#!/bin/bash
# the count of the lip's back for trial heads, both views: bash pipeline/blender/look/trials/lip_counts.sh <tag> ...
mapfile -t A < pipeline/blender/look/trials/lip_mixes.txt
for t in "$@"; do for vw in player front; do echo "$t $vw: $(.tools/blender/blender --background --factory-startup --python pipeline/blender/look/trials/lip_back.py -- out/work/h10/$t/sal-head.film.glb "${A[@]}" --view=$vw 2>/dev/null | grep "^LIPBACK" | awk '{printf "%s %s px (%s mm wide); ", $2, $4, $(NF-2)}')"; done; done
