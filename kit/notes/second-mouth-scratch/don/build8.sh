#!/usr/bin/env bash
# SCRATCH build8.sh <name> <fit.json> [tier]: as pipeline/mouth/build.sh calls the clone's tool on the raw pair of 3304148b (/tmp/don/in2: rough 90406a6d, the tree's
# own built/donnie.rough.json inFromCommit), then teeth_nodes.py -> /tmp/hd/<name>.<tier>.glb. With MOUTH_RINGS_OUT set, the rings and turns of the piece's points are kept.
D=/tmp/don/t19; mkdir -p $D; R=/home/user/workspace/vr-poker; F=3304148b57c0cf70b13e25ef9ce30968404528e8; T=${3:-rough}
python3 $R/pipeline/mouth/fit_mouth.py --man donnie --tier $T --in /tmp/don/in2/donnie-head.$T.glb --out $D/$1.$T.fit.glb --report $D/$1.$T.json --fit $2 --from $F >/dev/null 2>$D/$1.$T.err || { echo "fit failed"; tail -3 $D/$1.$T.err; }
M=$(python3 -c "import json; print(json.load(open('$2'))['teethNodes'])")
python3 $R/pipeline/mouth/teeth_nodes.py $D/$1.$T.fit.glb /tmp/hd/$1.$T.glb --material "$M" >/dev/null 2>>$D/$1.$T.err || { echo "nodes failed"; tail -3 $D/$1.$T.err; }
rm -f $D/$1.$T.fit.glb; rm -rf $R/pipeline/mouth/__pycache__
echo "$1 $T $(sha256sum /tmp/hd/$1.$T.glb | cut -c1-12) $(stat -c %s /tmp/hd/$1.$T.glb) B"
