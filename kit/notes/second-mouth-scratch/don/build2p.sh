#!/usr/bin/env bash
# build2p.sh <name> <tier> <fit.json>, PIECE=<folder/piece>: as build2s.sh with a scratch piece (make_piece.py behind PIECE_KNOBS)
set -uo pipefail
D=/tmp/don/t15; R=/home/user/workspace/vr-poker; mkdir -p $D
python3 /tmp/scr/mouth/fit_mouth.py --man donnie --tier $2 --in /tmp/don/in2/donnie-head.$2.glb --out $D/$1.$2.fit.glb --report $D/$1.$2.json --fit $3 --piece $PIECE.$2.npz --from 3304148b57c0cf70b13e25ef9ce30968404528e8 >/dev/null 2>$D/$1.$2.err || { echo "fit failed"; tail -3 $D/$1.$2.err; }
python3 /tmp/scr/mouth/teeth_nodes.py $D/$1.$2.fit.glb /tmp/hd/$1.$2.glb >/dev/null 2>>$D/$1.$2.err || { echo "nodes failed"; tail -3 $D/$1.$2.err; }
rm -f $D/$1.$2.fit.glb; rm -rf /tmp/scr/mouth/__pycache__
echo "$1 $2 $(sha256sum /tmp/hd/$1.$2.glb | cut -c1-12) $(stat -c %s /tmp/hd/$1.$2.glb) B"
