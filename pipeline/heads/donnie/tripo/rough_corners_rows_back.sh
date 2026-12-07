#!/bin/bash
# rough_corners_rows_back.sh IN.rough.glb IN.rough.json OUT.rough.glb REPORTS_DIR
# The road of B2686 (1) for rough's mouth corners (the trial read as c7): three passes of rows_back.py, each moving only the named shape's
# move of the named rows' points back behind the skin in front of them at the named mixes. No point at rest, no row, no normal, no picture.
#   1. the 22 pair rows that showed beside the opening, by jawOpen, at the widest speech, jawOpen 1 and the laugh's widest face, margin 2 mm
#   2. 27 rows of the left corner's web that lie under the skin at rest, by viseme_aa, at the widest speech, margin 2 mm
#   3. 6 of those rows, by jawOpen, at jawOpen 1, margin 2 mm
set -e
D=$(cd "$(dirname "$0")" && pwd); IN=$1; J=$2; OUT=$3; R=$4; T=$(mktemp -d /tmp/rcrb.XXXXXX)
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1.0,"mouthSmileRight":1.0,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1.0,"mouthLowerDownRight":1.0,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
python3 -B $D/rows_back.py --glb $IN --json $J --rows 8769,8771,8773,8774,8775,8776,8777,8778,8779,8780,8781,8782,8784,8969,8970,8971,8972,8973,8974,8975,8977,9004 \
  --mixes "{\"widestSpeech\":{\"viseme_aa\":1,\"jawOpen\":0.749},\"jawOpen1\":{\"jawOpen\":1},\"laughPeak\":$LAUGH}" --margin 2 --out $T/1.rough.glb --report $R/pass1.json > /dev/null
python3 -B $D/rows_back.py --glb $T/1.rough.glb --json $J --rows 1095,2669,6363,3843,3803,1113,6364,3841,3800,1115,1143,1146,3756,3780,7939,2668,1166,3804,3766,3802,1114,3755,7638,1237,3844,3991,7946 \
  --mixes '{"widestSpeech":{"viseme_aa":1,"jawOpen":0.749}}' --by viseme_aa --margin 2 --out $T/2.rough.glb --report $R/pass2.json > /dev/null
python3 -B $D/rows_back.py --glb $T/2.rough.glb --json $J --rows 1113,1115,1146,3803,1143,3780 --mixes '{"jawOpen1":{"jawOpen":1}}' --by jawOpen --margin 2 --out $OUT --report $R/pass3.json > /dev/null
rm -rf $T $D/__pycache__ $D/../__pycache__; sha256sum $OUT
