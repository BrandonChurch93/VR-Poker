#!/bin/bash
# B446 as the joiner words it: the three each alone with its time, and npx tsc --noEmit exit 0, with the second form's pair laid over the tree; the tree is put back after. Nothing may run beside it.
cd /tmp/vh/game
L=/tmp/vh/rr/b446.form2.each.log
{ echo "tree $(git rev-parse HEAD); status before: $(git status --porcelain | tr '\n' ' ')"
cp /tmp/vh/ulr2/pair/vince-head.film.glb /tmp/vh/ulr2/pair/vince-head.rough.glb public/assets/men/
echo "blobs laid: $(git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb | tr '\n' ' ')"
echo "== npx tsc --noEmit, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); npx tsc --noEmit; echo "tsc exit $? in $(( $(date +%s)-s )) s, end $(TZ=America/Boise date '+%-I:%M:%S %p')"
for t in tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts; do
  echo "== $t alone, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); NO_COLOR=1 npx vitest run $t 2>&1 | tail -8; echo "$t exit ${PIPESTATUS[0]} in $(( $(date +%s)-s )) s, end $(TZ=America/Boise date '+%-I:%M:%S %p')"
done
cp /tmp/vh/ulr2/pair/fit_head.json pipeline/heads/vince/tripo/built/fit_head.json; cp /home/user/workspace/VR-Poker/tests/faces.head.vince.test.ts tests/faces.head.vince.test.ts
t=tests/faces.head.vince.test.ts; echo "== $t alone (laid as the gate lays it), start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); NO_COLOR=1 npx vitest run $t 2>&1 | tail -8; echo "$t exit ${PIPESTATUS[0]} in $(( $(date +%s)-s )) s, end $(TZ=America/Boise date '+%-I:%M:%S %p')"
git checkout -q -- public tests pipeline
echo "status after: $(git status --porcelain | tr '\n' ' ')"; echo DONE; } > $L 2>&1
