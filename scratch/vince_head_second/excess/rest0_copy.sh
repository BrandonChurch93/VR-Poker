#!/bin/bash
# rest0_copy.sh -- line 14 of the list on the placed film 4bcaaff2 (lead's B5916 (1)). Moves no bar; turns two UNKNOWN cells into numbers.
# An UNTRACKED copy of tests/faces.head.vince.test.ts with 2 lines changed (the face named "rest" is every shape at 0 when REST0 is
# set, in the four cells' row and in the closed faces' row); the placed film laid over the game tree's public/assets/men (which holds
# the film before, ce2108cb); the copy run ALONE (-t toothpick); the tree put back by git checkout; the copy deleted. Nothing beside it.
G=/tmp/vh/game; C=/home/user/workspace/VR-Poker; L=/tmp/vh/rest0; t=tests/zz_rest0.test.ts
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
cd $G
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): game tree $(git rev-parse HEAD); its status: [$(git status --porcelain | tr '\n' ' ')]"
echo "  game tree's blobs before: film $(git hash-object public/assets/men/vince-head.film.glb) rough $(git hash-object public/assets/men/vince-head.rough.glb) test $(git hash-object tests/faces.head.vince.test.ts)"
echo "  the placed pair's blobs before (the clone, $(git -C $C rev-parse HEAD)): film $(git -C $C hash-object public/assets/men/vince-head.film.glb) rough $(git -C $C hash-object public/assets/men/vince-head.rough.glb) test $(git -C $C hash-object tests/faces.head.vince.test.ts); clone status: [$(git -C $C status --porcelain | tr '\n' ' ')]"
echo "  mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
python3 -B - <<'PY' || exit 2
s = open('tests/faces.head.vince.test.ts').read()
for old, new in (('        const face = f2.face;\n', '        const face = process.env.REST0 && name === "rest" ? {} : f2.face;\n'),
                 ('        const face = FACES[name]!;\n', '        const face = process.env.REST0 && name === "rest" ? {} : FACES[name]!;\n')):
    assert s.count(old) == 1, old
    s = s.replace(old, new)
open('tests/zz_rest0.test.ts', 'w').write(s)
PY
diff tests/faces.head.vince.test.ts $t > $L/zz_rest0.diff.txt; echo "the copy differs from the test in $(grep -c '^>' $L/zz_rest0.diff.txt) lines"; cat $L/zz_rest0.diff.txt | cut -c1-200
cp $C/public/assets/men/vince-head.film.glb public/assets/men/vince-head.film.glb
echo "blobs laid: film $(git hash-object public/assets/men/vince-head.film.glb) rough $(git hash-object public/assets/men/vince-head.rough.glb)"
s0=$(date +%s); REST0=1 NO_COLOR=1 npx vitest run $t -t toothpick > $L/rest0.85a2bb58.log 2>&1; echo "the copy's run: exit $? in $(( $(date +%s)-s0 )) s"
grep -E "Tests |Test Files" $L/rest0.85a2bb58.log
git checkout -q -- public; rm -f $t
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): game tree's status: [$(git status --porcelain | tr '\n' ' ')]"
echo "  game tree's blobs after: film $(git hash-object public/assets/men/vince-head.film.glb) rough $(git hash-object public/assets/men/vince-head.rough.glb) test $(git hash-object tests/faces.head.vince.test.ts)"
echo "  the placed pair's blobs after: film $(git -C $C hash-object public/assets/men/vince-head.film.glb) rough $(git -C $C hash-object public/assets/men/vince-head.rough.glb); clone status: [$(git -C $C status --porcelain | tr '\n' ' ')]"
echo "  mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}')"
echo "== the rows' own words, rest alone"
grep -E "head, rest: " $L/rest0.85a2bb58.log | cut -c1-520
