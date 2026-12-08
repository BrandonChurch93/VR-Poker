#!/bin/bash
# gate_donnie.sh: the first mouth's builder's gate (gate_sal.sh: tsc, the faces' files, talk.mouth-drawn, the man's scene files) turned to Donnie,
# in /tmp/wtJ as it is checked out; the unit project alone, so no file of the browser list is run. Run with the machine alone.
cd /tmp/wtJ
echo "tree $(git rev-parse HEAD) + donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-16) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-16)"
git status --short | grep -v "^??"
TZ=America/Boise date '+%-I:%M:%S %p'
npx tsc --noEmit; echo "tsc exit $?"
TZ=America/Boise date '+%-I:%M:%S %p'
npx vitest run --project unit tests/faces.*.test.ts tests/talk.mouth-drawn.test.ts tests/scene.donnie.*.test.ts tests/scene.men.*.test.ts --reporter=default --reporter=json --outputFile=/tmp/don/gate_donnie.json 2>&1 | tail -120
echo "vitest exit ${PIPESTATUS[0]}"
TZ=America/Boise date '+%-I:%M:%S %p'
