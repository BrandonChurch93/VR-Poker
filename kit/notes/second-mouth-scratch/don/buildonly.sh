#!/usr/bin/env bash
# buildonly.sh <name> <tier> <fit.json>: one tier built by the scratch tool to /tmp/hd/<name>.<tier>.glb, no rows run
set -uo pipefail
D=/tmp/don/t13; F=${FIT_DIR:-/tmp/don/t14}
python3 $F/fit_mouth.py --man donnie --tier $2 --in /tmp/don/in/donnie-head.$2.glb --out $D/$1.$2.fit.glb --report $D/$1.$2.json --fit $3 --from 3a673d3413984d5027d6873017c9549dc2d66947 >/dev/null 2>$D/$1.$2.err || { echo "fit failed"; tail -3 $D/$1.$2.err; }
python3 $F/teeth_nodes.py $D/$1.$2.fit.glb /tmp/hd/$1.$2.glb --material donnie_clay_teeth >/dev/null 2>>$D/$1.$2.err || { echo "nodes failed"; tail -3 $D/$1.$2.err; }
rm -f $D/$1.$2.fit.glb
