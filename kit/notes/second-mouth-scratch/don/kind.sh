#!/usr/bin/env bash
# kind.sh <name> '<json patch of the fit>': both tiers built with the clone's own fit tool and fit (as committed) plus the patch, 3a673d34's heads, into /tmp/don/k/<name>.<tier>.glb
set -euo pipefail
name="$1"; patch="$2"; R=/home/user/workspace/vr-poker; D=/tmp/don/k; mkdir -p $D
python3 - "$patch" "$D/$name.fit.json" <<'P'
import json,sys
f=json.load(open('/home/user/workspace/vr-poker/pipeline/mouth/fit/donnie.json')); f.update(json.loads(sys.argv[1])); json.dump(f,open(sys.argv[2],'w'))
P
for tier in rough film; do
python3 $R/pipeline/mouth/fit_mouth.py --man donnie --tier $tier --in /tmp/don/in/donnie-head.$tier.glb --out $D/$name.$tier.fit.glb --report $D/$name.$tier.json --fit $D/$name.fit.json --from 3a673d3413984d5027d6873017c9549dc2d66947 >/dev/null
python3 $R/pipeline/mouth/teeth_nodes.py $D/$name.$tier.fit.glb $D/$name.$tier.glb --material donnie_clay_teeth >/dev/null
cp $D/$name.$tier.glb /tmp/hd/$name.$tier.glb
echo "$name $tier $(sha256sum $D/$name.$tier.glb | cut -c1-64) $(stat -c %s $D/$name.$tier.glb) B"
done
