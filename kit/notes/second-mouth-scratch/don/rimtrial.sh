#!/usr/bin/env bash
# rimtrial.sh <name> '<json patch of the fit>': builds both tiers on the clone's fit with the patch (3a673d34's heads), lays them into /tmp/wtF
# (the faces' tip with a62fce9cb's live.ts) for the run, prints the rim's row, the two rows' row, the laugh's flesh row and the neck's, then puts the tip pair back.
set -uo pipefail
name="$1"; patch="$2"; R=/home/user/workspace/vr-poker; D=/tmp/don/t11; mkdir -p $D
python3 - "$patch" "$D/$name.fit.json" <<'P'
import json,sys
f=json.load(open('/home/user/workspace/vr-poker/pipeline/mouth/fit/donnie.json')); f.update(json.loads(sys.argv[1])); json.dump(f,open(sys.argv[2],'w'))
P
for tier in rough film; do
python3 $R/pipeline/mouth/fit_mouth.py --man donnie --tier $tier --in /tmp/don/in/donnie-head.$tier.glb --out $D/$name.$tier.fit.glb --report $D/$name.$tier.json --fit $D/$name.fit.json --from 3a673d3413984d5027d6873017c9549dc2d66947 >/dev/null || echo "fit failed $tier"
python3 $R/pipeline/mouth/teeth_nodes.py $D/$name.$tier.fit.glb $D/$name.$tier.glb >/dev/null || echo "nodes failed $tier"
cp $D/$name.$tier.glb /tmp/wtF/public/assets/men/donnie-head.$tier.glb
done
cd /tmp/wtF; echo "== $name $patch"
npx vitest run --project unit tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/faces.donnie-laugh-mouth.test.ts tests/scene.donnie.mouth-neck.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' | rg "the rim over his upper teeth [0-9]|Tests |^ +× " | sed -E 's/^Donnie (rough|film), cell 640x480 at 13.3 degrees from the seat, his head upright in the picture, laugh.s peak \(jawOpen [0-9.]+\): /  \1: /' | cut -c1-260
for tier in rough film; do cp /tmp/hd/tip.$tier.glb /tmp/wtF/public/assets/men/donnie-head.$tier.glb; done
sha256sum /tmp/wtF/public/assets/men/donnie-head.{film,rough}.glb | cut -c1-12 | tr '\n' ' '; echo
