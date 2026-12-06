#!/bin/bash
# stills of trial heads for sheets (head_builder_twelve): bash pipeline/blender/look/trials/stills.sh <rows, e.g. "R X C S"> <tag> [<tag> ...]  -> out/work/h12/st/<tag>/<row>_<view>.png (860 px, the lamp out of the eyes)
. pipeline/blender/look/trials/mixes.sh; ROWS=$1; shift
one() { A=(); for r in $ROWS; do A+=("$r:${!r}"); done
  .tools/blender/blender --background --factory-startup --python pipeline/blender/look/pose_stills.py -- out/work/h10/$1/sal-head.film.glb out/work/h12/st/$1 "${A[@]}" --views=player,front --height=0.40 --size=860 --lamp-in-eyes=0 > out/work/h12/st/$1.log 2>&1 || echo "$1 stills FAILED"; }
S0=$(date +%s); n=0
for t in "$@"; do one $t & n=$((n+1)); if [ $((n % 4)) = 0 ]; then wait; fi; done; wait
echo "stills of $# heads, rows $ROWS, in $(( $(date +%s) - S0 )) s"
