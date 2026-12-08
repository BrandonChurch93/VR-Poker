#!/usr/bin/env bash
# build2.sh <name> <tier> <fit.json>: one tier built by the clone's tool on the head builder's pair of 3304148b (/tmp/don/in2) to /tmp/hd/<name>.<tier>.glb
set -uo pipefail
D=/tmp/don/t15; R=/home/user/workspace/vr-poker; mkdir -p $D
python3 /home/user/workspace/vr-poker/pipeline/mouth/fit_mouth.py --man donnie --tier $2 --in /tmp/don/in2/donnie-head.$2.glb --out $D/$1.$2.fit.glb --report $D/$1.$2.json --fit $3 --from 3304148b57c0cf70b13e25ef9ce30968404528e8 >/dev/null 2>$D/$1.$2.err || { echo "fit failed"; tail -3 $D/$1.$2.err; }
python3 /home/user/workspace/vr-poker/pipeline/mouth/teeth_nodes.py $D/$1.$2.fit.glb /tmp/hd/$1.$2.glb >/dev/null 2>>$D/$1.$2.err || { echo "nodes failed"; tail -3 $D/$1.$2.err; }
rm -f $D/$1.$2.fit.glb; rm -rf /home/user/workspace/vr-poker/pipeline/mouth/__pycache__
echo "$1 $2 $(sha256sum /tmp/hd/$1.$2.glb | cut -c1-12) $(stat -c %s /tmp/hd/$1.$2.glb) B"
