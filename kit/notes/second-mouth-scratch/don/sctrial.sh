#!/usr/bin/env bash
# sctrial.sh <name> '<json patch of the fit>': both tiers built with /tmp/don/t12's copy of the fit tool (the cornerLining trial), then the scowl's reading by
# /tmp/hd/scowl.py (IOD 86.9 mm, from the bare head's -7.291 mm = -0.0839 IOD), then the rows on /tmp/wtF, then the tip pair put back.
set -uo pipefail
name="$1"; patch="$2"; D=/tmp/don/t12
python3 - "$patch" "$D/$name.fit.json" <<'P'
import json,sys
f=json.load(open('/home/user/workspace/vr-poker/pipeline/mouth/fit/donnie.json'))
def up(a,b):
    for k,v in b.items():
        if isinstance(v,dict) and isinstance(a.get(k),dict): up(a[k],v)
        else: a[k]=v
up(f,json.loads(sys.argv[1])); json.dump(f,open(sys.argv[2],'w'))
P
for tier in rough film; do
python3 $D/fit_mouth.py --man donnie --tier $tier --in /tmp/don/in/donnie-head.$tier.glb --out $D/$name.$tier.fit.glb --report $D/$name.$tier.json --fit $D/$name.fit.json --from 3a673d3413984d5027d6873017c9549dc2d66947 >/dev/null || echo "fit failed $tier"
python3 $D/teeth_nodes.py $D/$name.$tier.fit.glb $D/$name.$tier.glb >/dev/null || echo "nodes failed $tier"
cp $D/$name.$tier.glb /tmp/wtF/public/assets/men/donnie-head.$tier.glb
done
echo "== $name $patch"; python3 /tmp/hd/scowl.py $D/$name.film.glb 86.9 | cut -c1-200
python3 -c "
import json; print('  cornerLining:', json.dumps(json.load(open('$D/$name.film.json')).get('cornerLining'))[:300])"
cd /tmp/wtF
npx vitest run --project unit tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/faces.donnie-laugh-mouth.test.ts tests/scene.donnie.mouth-neck.test.ts tests/faces.smile-scowl.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' | rg "the rim over his upper teeth [0-9]|Tests |^ +× |AssertionError" | sed -E 's/^Donnie (rough|film), cell 640x480 at 13.3 degrees from the seat, his head upright in the picture, laugh.s peak \(jawOpen [0-9.]+\): /  \1: /' | cut -c1-230
for tier in rough film; do cp /tmp/hd/tip.$tier.glb /tmp/wtF/public/assets/men/donnie-head.$tier.glb; done
sha256sum /tmp/wtF/public/assets/men/donnie-head.{film,rough}.glb | cut -c1-12 | tr '\n' ' '; echo
