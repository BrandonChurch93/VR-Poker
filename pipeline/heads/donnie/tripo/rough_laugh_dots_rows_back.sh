#!/bin/bash
# rough_laugh_dots_rows_back.sh IN.rough.glb IN.rough.json OUT.rough.glb REPORTS_DIR
# The dots at the laugh (B2686 (2), B2757 (2), B2791 (1); the trial read as d2): one pass of rows_back.py. The skin rows 3902 and 3903 of the
# near corner's web go back behind the skin in front of them at the laugh's widest face, by mouthSmileLeft's move alone, margin 2 mm.
# No point at rest, no row, no normal, no picture, no other shape and no other draw is written.
set -e
D=$(cd "$(dirname "$0")" && pwd); IN=$1; J=$2; OUT=$3; R=$4
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1.0,"mouthSmileRight":1.0,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1.0,"mouthLowerDownRight":1.0,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
python3 -B $D/rows_back.py --glb $IN --json $J --rows 3902,3903 --mixes "{\"laughPeak\":$LAUGH}" --by mouthSmileLeft --margin 2 --out $OUT --report $R/pass1.json > /dev/null
rm -rf $D/__pycache__ $D/../__pycache__; sha256sum $OUT
