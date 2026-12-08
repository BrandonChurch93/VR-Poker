#!/usr/bin/env bash
# trial2.sh <name> <fit.json>: both tiers built by the scratch tool (/tmp/don/t14) on the head builder's pair of 3304148b (/tmp/don/in2), laid into
# /tmp/wtJ checked out at the scratch merge fa146bd1a for my six files' 27 rows, then wtJ put back at 4afd7ee6e with no stray file.
set -uo pipefail
name="$1"; fit="$2"; D=/tmp/don/t15; F=/tmp/don/t14; M=$(cat /tmp/don/merge3.txt)
for tier in rough film; do
python3 $F/fit_mouth.py --man donnie --tier $tier --in /tmp/don/in2/donnie-head.$tier.glb --out $D/$name.$tier.fit.glb --report $D/$name.$tier.json --fit $fit --from 3304148b >/dev/null 2>$D/$name.$tier.err || echo "fit failed $tier: $(tail -1 $D/$name.$tier.err | cut -c1-200)"
python3 $F/teeth_nodes.py $D/$name.$tier.fit.glb /tmp/hd/$name.$tier.glb >/dev/null || echo "nodes failed $tier"; rm -f $D/$name.$tier.fit.glb
done
cd /tmp/wtJ; git checkout -q --detach $M; for tier in rough film; do cp /tmp/hd/$name.$tier.glb public/assets/men/donnie-head.$tier.glb; done
echo "== $name on $(git rev-parse --short HEAD) | film $(sha256sum /tmp/hd/$name.film.glb | cut -c1-12) rough $(sha256sum /tmp/hd/$name.rough.glb | cut -c1-12)"
npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/faces.donnie-laugh-mouth.test.ts tests/scene.donnie.mouth-neck.test.ts tests/scene.donnie.mouth-tone.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > $D/$name.rows.log
rg -a "^Donnie .*(the opening|tooth tops|upper row [0-9]+ px|left end less|the rim over his upper teeth [0-9])|Tests |^ +× " $D/$name.rows.log | sed -E 's/, cell 640x480 at 13.3 degrees from the seat, (his head upright in the picture, )?laugh.s peak \([^)]*\)(, head [-0-9.]+ degrees down)?//; s/; beside, no bar.*//; s/; tongue [0-9]+ px, gums.*//; s/the tops of its eight parts.*mm; //; s/ \(the copy of F3[^)]*\)//; s/ \(F3.s[^)]*\)//' | cut -c1-230
git checkout -q -- public/assets/men; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; echo "wtJ $(git rev-parse --short HEAD) stray $(git status --short | wc -l)"
