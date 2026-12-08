#!/usr/bin/env bash
# SCRATCH build4.sh <name> <fit.json>: the rough head with FILM's piece (pipeline/mouth/built/piece.film.npz) by the clone's tool -> /tmp/hd/<name>.rough.glb
D=/tmp/don/t15; R=/home/user/workspace/vr-poker
python3 $R/pipeline/mouth/fit_mouth.py --man donnie --tier rough --piece $R/pipeline/mouth/built/piece.film.npz --in /tmp/don/in2/donnie-head.rough.glb --out $D/$1.rough.fit.glb --report $D/$1.rough.json --fit $2 --from 3304148b57c0cf70b13e25ef9ce30968404528e8 >/dev/null 2>$D/$1.err || { echo "fit failed"; tail -3 $D/$1.err; }
python3 $R/pipeline/mouth/teeth_nodes.py $D/$1.rough.fit.glb /tmp/hd/$1.rough.glb >/dev/null 2>>$D/$1.err || { echo "nodes failed"; tail -3 $D/$1.err; }
rm -f $D/$1.rough.fit.glb; rm -rf $R/pipeline/mouth/__pycache__
echo "$1 rough(film's piece) $(sha256sum /tmp/hd/$1.rough.glb | cut -c1-12) $(stat -c %s /tmp/hd/$1.rough.glb) B"
