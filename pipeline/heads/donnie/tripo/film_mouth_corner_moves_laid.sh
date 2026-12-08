#!/bin/bash
# film_mouth_corner_moves_laid.sh IN.film.glb OUT.film.glb REPORTS_DIR
# Film's mouth corners at the page's widest speech (B2773 (1), B2796 (1)): the moves of jawOpen and viseme_aa that the trials under /tmp
# reached (the rows_back.py passes read as f15, then corner_moves_blend.py with the far corner's zone of 12 mm on point 2111 and the near
# corner's of 8 mm on point 2342) are laid into the head file from film_mouth_corner_moves.json, float32 bit for bit, by moves_carried.py.
# The base must be the film file of sha256 e5d84f06. No point at rest, no row, no normal, no picture, no other shape and no other draw
# is written.
set -e
D=$(cd "$(dirname "$0")" && pwd); IN=$1; OUT=$2; R=$3
python3 -B $D/moves_carried.py lay --base $IN --moves $D/film_mouth_corner_moves.json --out $OUT --report $R/laid.json > /dev/null
rm -rf $D/__pycache__ $D/../__pycache__; sha256sum $OUT
