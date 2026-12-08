#!/usr/bin/env bash
# SCRATCH build7.sh <name> <fit.json>: rough, the clone's tool (769825d7) and the tree's own piece (make_piece.py's, no --piece), on the raw rough 0ede6f9a (/tmp/don/in3), as pipeline/mouth/build.sh calls it -> /tmp/hd/<name>.rough.glb
D=/tmp/don/t15; R=/home/user/workspace/vr-poker; F=9deed3b5ff9b4e0439e72243670eefe3c22e4953
python3 $R/pipeline/mouth/fit_mouth.py --man donnie --tier rough --in /tmp/don/in3/donnie-head.rough.glb --out $D/$1.rough.fit.glb --report $D/$1.rough.json --fit $2 --from $F >/dev/null 2>$D/$1.err || { echo "fit failed"; tail -3 $D/$1.err; }
M=$(python3 -c "import json; print(json.load(open('$2'))['teethNodes'])")
python3 $R/pipeline/mouth/teeth_nodes.py $D/$1.rough.fit.glb /tmp/hd/$1.rough.glb --material "$M" >/dev/null 2>>$D/$1.err || { echo "nodes failed"; tail -3 $D/$1.err; }
rm -f $D/$1.rough.fit.glb; rm -rf $R/pipeline/mouth/__pycache__
echo "$1 rough $(sha256sum /tmp/hd/$1.rough.glb | cut -c1-12) $(stat -c %s /tmp/hd/$1.rough.glb) B"
