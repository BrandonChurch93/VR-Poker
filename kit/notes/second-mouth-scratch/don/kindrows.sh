#!/usr/bin/env bash
# kindrows.sh <name>: lays /tmp/hd/<name>.{film,rough}.glb into /tmp/wtF (faces' tip ed73ee2a4 + a62fce9cb's live.ts), runs the rim's, rows', laugh's flesh and neck rows, puts the tip pair back
set -uo pipefail; name=$1
for tier in rough film; do cp /tmp/hd/$name.$tier.glb /tmp/wtF/public/assets/men/donnie-head.$tier.glb; done
cd /tmp/wtF; echo "== $name on /tmp/wtF"
npx vitest run --project unit tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/faces.donnie-laugh-mouth.test.ts tests/scene.donnie.mouth-neck.test.ts --reporter=default 2>&1 | sed -E 's/\x1b\[[0-9;]*m//g' > /tmp/don/kr_$name.log
rg "the rim over his upper teeth [0-9]|Tests |^ +× |tallest" /tmp/don/kr_$name.log | cut -c1-420
for tier in rough film; do cp /tmp/hd/tip.$tier.glb /tmp/wtF/public/assets/men/donnie-head.$tier.glb; done
