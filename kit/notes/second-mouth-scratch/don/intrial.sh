#!/usr/bin/env bash
# intrial.sh <name> '<json patch of the fit, laid over k1's>': builds both tiers on the clone's committed fit with k1's patch and this one (3a673d34's heads),
# lays them into /tmp/wtF (the faces' tip ed73ee2a4 with a62fce9cb's live.ts) for the run, prints the inside's, rim's, rows', laugh's flesh and neck rows,
# then puts the landed pair of 4f416593e back. The pair stays at /tmp/hd/<name>.<tier>.glb.
set -uo pipefail
name="$1"; patch="$2"; R=/home/user/workspace/vr-poker; D=/tmp/don/t13; mkdir -p $D
python3 - "$patch" "$D/$name.fit.json" <<'P'
import json,sys
f=json.load(open('/home/user/workspace/vr-poker/pipeline/mouth/fit/donnie.json'))
f.update({"normalsUp":{"rough":{"1":35,"2":14.5},"film":{"1":40,"2":20}},"teethLift":{"1":2.5,"2":4},"upperShiftMm":[0,-0.5,0]}); f.update(json.loads(sys.argv[1])); json.dump(f,open(sys.argv[2],'w'))
P
for tier in rough film; do
python3 ${FIT_DIR:-$R/pipeline/mouth}/fit_mouth.py --man donnie --tier $tier --in /tmp/don/in/donnie-head.$tier.glb --out $D/$name.$tier.fit.glb --report $D/$name.$tier.json --fit $D/$name.fit.json --from 3a673d3413984d5027d6873017c9549dc2d66947 >/dev/null 2>$D/$name.$tier.err || echo "fit failed $tier: $(tail -1 $D/$name.$tier.err | cut -c1-200)"
python3 ${FIT_DIR:-$R/pipeline/mouth}/teeth_nodes.py $D/$name.$tier.fit.glb $D/$name.$tier.glb >/dev/null || echo "nodes failed $tier"
cp $D/$name.$tier.glb /tmp/hd/$name.$tier.glb; cp $D/$name.$tier.glb /tmp/wtF/public/assets/men/donnie-head.$tier.glb; rm -f $D/$name.$tier.fit.glb
done
cd /tmp/wtF; echo "== $name $patch | film $(sha256sum /tmp/hd/$name.film.glb | cut -c1-12) rough $(sha256sum /tmp/hd/$name.rough.glb | cut -c1-12)"
npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/faces.donnie-laugh-mouth.test.ts tests/scene.donnie.mouth-neck.test.ts tests/scene.donnie.mouth-tone.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > $D/$name.rows.log
rg "^Donnie .*(the opening|the rim over his upper teeth [0-9]|upper row [0-9]+ px|tooth tops)|chin skin paint|Tests |^ +× " $D/$name.rows.log | sed -E 's/, cell 640x480 at 13.3 degrees from the seat, (his head upright in the picture, )?laugh.s peak \([^)]*\)(, head [-0-9.]+ degrees down)?//' | cut -c1-330
for tier in rough film; do cp /tmp/hd/land.$tier.glb /tmp/wtF/public/assets/men/donnie-head.$tier.glb; done
