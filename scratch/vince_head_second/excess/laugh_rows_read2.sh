#!/bin/bash
# laugh_rows_read2.sh <out log>: lines 22 to 25 (and 21) of the standing table READ on the placed pair of agent/head-vince 85a2bb58
# (the lead's B5967 (5): a read by count, no make, no draw, no bar). It is laugh_rows_read.sh (scratch d7f7e73a) with one thing added:
# the game tree /tmp/vh/game (a47f466e) holds the pair before (film ce2108cb), so the clone's own two head files (85a2bb58) are copied
# over the tree's public/assets/men first and their blobs printed; the tree is put back after by git checkout and its status printed.
# COPIES of tests/faces.laugh-shapes.test.ts and tests/faces.laugh-squeeze.test.ts are run in which nothing is changed but:
# it.fails -> it for Vince's rows, and expect( -> expect.soft( , so that every bar of a row that does not hold prints its own words and
# number instead of the first alone. Only rows whose name holds "Vince" are run. The copies are deleted after. No timeout is touched.
set -u
export PYTHONDONTWRITEBYTECODE=1
CL=/home/user/workspace/VR-Poker
cd /tmp/vh/game || exit 1
echo "the game tree: $(git rev-parse HEAD); the clone: $(git -C $CL rev-parse HEAD)"
for t in film rough; do cp $CL/public/assets/men/vince-head.$t.glb public/assets/men/vince-head.$t.glb; done
echo "the pair read (git hash-object in the game tree, film then rough):"; git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
echo "the clone's own (git rev-parse HEAD:path, film then rough):"; git -C $CL rev-parse HEAD:public/assets/men/vince-head.film.glb HEAD:public/assets/men/vince-head.rough.glb
for f in laugh-shapes laugh-squeeze; do
  sed -e 's/it\.fails(/it(/g' -e 's/? it\.fails : it;/? it : it;/' -e 's/\bexpect(/expect.soft(/g' tests/faces.$f.test.ts > tests/zz_read.$f.test.ts
done
echo "it.fails left in the copies:"; grep -c 'it\.fails' tests/zz_read.laugh-shapes.test.ts tests/zz_read.laugh-squeeze.test.ts
S=$(date +%s.%N)
NO_COLOR=1 npx vitest run tests/zz_read.laugh-shapes.test.ts tests/zz_read.laugh-squeeze.test.ts -t Vince --reporter=verbose > "$1" 2>&1
echo "vitest exit $? in $(echo "$(date +%s.%N) - $S" | bc) s"
rm -f tests/zz_read.laugh-shapes.test.ts tests/zz_read.laugh-squeeze.test.ts
git checkout -q -- public tests pipeline
echo "the tree put back; its status and its pair's blobs:"; git status --short; git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
