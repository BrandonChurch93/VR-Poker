#!/bin/bash
# stills of a trial head: bash pipeline/blender/look/trials/st.sh <tag> [rows: R W X C S]   -> out/work/h10/st/<tag>/<row>_<view>.png
. pipeline/blender/look/trials/mixes.sh; T=$1; shift; A=()
for r in "$@"; do A+=("$r:${!r}"); done
.tools/blender/blender --background --factory-startup --python pipeline/blender/look/pose_stills.py -- out/work/h10/$T/sal-head.film.glb out/work/h10/st/$T "${A[@]}" --views=player,front --height=0.40 --size=560 > out/work/h10/st_$T.log 2>&1 || { echo "$T stills FAILED"; tail -3 out/work/h10/st_$T.log; }
