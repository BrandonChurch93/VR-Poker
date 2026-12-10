#!/bin/bash
# laugh_rows_read.sh <out log>: a READ, no make, no draw, no bar. In the gate's game tree (/tmp/vh/game at a47f466e, the placed pair in
# public/assets/men) it runs COPIES of tests/faces.laugh-shapes.test.ts and tests/faces.laugh-squeeze.test.ts in which nothing is changed but:
# it.fails -> it for Vince's rows, and expect( -> expect.soft( , so that every bar of a row that does not hold prints its own words and
# number instead of the first alone. Only rows whose name holds "Vince" are run. The copies are deleted after; the tree is put back.
set -u
export PYTHONDONTWRITEBYTECODE=1
cd /tmp/vh/game || exit 1
for f in laugh-shapes laugh-squeeze; do
  sed -e 's/it\.fails(/it(/g' -e 's/? it\.fails : it;/? it : it;/' -e 's/\bexpect(/expect.soft(/g' tests/faces.$f.test.ts > tests/zz_read.$f.test.ts
done
grep -c 'it\.fails' tests/zz_read.laugh-shapes.test.ts tests/zz_read.laugh-squeeze.test.ts
git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
NO_COLOR=1 npx vitest run tests/zz_read.laugh-shapes.test.ts tests/zz_read.laugh-squeeze.test.ts -t Vince --reporter=verbose > "$1" 2>&1
echo "vitest exit $?"
rm -f tests/zz_read.laugh-shapes.test.ts tests/zz_read.laugh-squeeze.test.ts
git checkout -q -- public tests pipeline
git status --short
