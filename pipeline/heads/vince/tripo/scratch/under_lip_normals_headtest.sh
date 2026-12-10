#!/bin/bash
# under_lip_normals_headtest.sh: N1 to N4 of under_lip_normals.bars.txt. The files of 85a2bb58 itself (git show, not /tmp) are laid over
# the game tree, then the MADE film and rough (/tmp/vh/normals/made) over public/assets/men/ and pipeline/heads/vince/tripo/built/ in
# that tree alone; the head's test is run once; the tree is put back. Nothing may run beside it. No timeout is touched.
C=85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7; G=/home/user/workspace/VR-Poker/.git; L=/tmp/vh/normals/headtest.log; M=/tmp/vh/normals/made
if pgrep -f 'chrome|vitest|vite |tsc|gate5' >/dev/null; then echo "something runs; refused" > $L; exit 1; fi
cd /tmp/vh/game || exit 1
{ echo "tree $(git rev-parse HEAD); status before: $(git status --porcelain | tr '\n' ' ')"
for p in public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/vince-head.film.glb pipeline/heads/vince/tripo/built/vince-head.rough.glb pipeline/heads/vince/tripo/built/fit_head.json pipeline/heads/vince/tripo/shape_pins.json pipeline/heads/vince/tripo/shape_pins.points.json tests/faces.head.vince.test.ts; do
  git --git-dir=$G show $C:$p > $p; echo "laid $p $(git hash-object $p) commit's $(git --git-dir=$G rev-parse $C:$p)"; done
for t in film rough; do for d in public/assets/men pipeline/heads/vince/tripo/built; do cp $M/vince-head.$t.glb $d/vince-head.$t.glb; echo "made laid $d/vince-head.$t.glb $(git hash-object $d/vince-head.$t.glb)"; done; done
t=tests/faces.head.vince.test.ts; echo "== $t, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); NO_COLOR=1 npx vitest run $t > /tmp/vh/normals/headtest.head.log 2>&1; echo "$t exit $? in $(( $(date +%s)-s )) s"; tail -6 /tmp/vh/normals/headtest.head.log
git checkout -q -- public tests pipeline
echo "status after: $(git status --porcelain | tr '\n' ' '); film back $(git hash-object public/assets/men/vince-head.film.glb); end $(TZ=America/Boise date '+%-I:%M:%S %p')"; echo DONE; } > $L 2>&1
