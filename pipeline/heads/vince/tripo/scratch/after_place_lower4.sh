#!/bin/bash
# After the placing: the head's test, tsc and the three faces' tests (-t Vince) with the files of the placing commit itself
# (taken by git show from the commit, not from /tmp) laid over the game tree; the tree is put back after. Nothing may run beside it.
C=85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7; G=/home/user/workspace/VR-Poker/.git; L=/tmp/vh/rr/after_place.lower4.log
if pgrep -f 'chrome|vitest|vite |tsc|gate5' >/dev/null; then echo "something runs; refused" > $L; exit 1; fi
cd /tmp/vh/game || exit 1
{ echo "tree $(git rev-parse HEAD); status before: $(git status --porcelain | tr '\n' ' ')"
for p in public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/vince-head.film.glb pipeline/heads/vince/tripo/built/vince-head.rough.glb pipeline/heads/vince/tripo/built/fit_head.json pipeline/heads/vince/tripo/shape_pins.json pipeline/heads/vince/tripo/shape_pins.points.json tests/faces.head.vince.test.ts; do
  git --git-dir=$G show $C:$p > $p; echo "laid $p $(git hash-object $p) commit's $(git --git-dir=$G rev-parse $C:$p)"; done
echo "== npx tsc --noEmit, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); npx tsc --noEmit; echo "tsc exit $? in $(( $(date +%s)-s )) s"
t=tests/faces.head.vince.test.ts; echo "== $t, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); NO_COLOR=1 npx vitest run $t > /tmp/vh/rr/after_place.lower4.head.log 2>&1; echo "$t exit $? in $(( $(date +%s)-s )) s"; tail -6 /tmp/vh/rr/after_place.lower4.head.log
echo "== the three faces' tests -t Vince, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.laugh-shapes.test.ts tests/faces.laugh-squeeze.test.ts tests/faces.eye-disc-drawn.test.ts -t Vince > /tmp/vh/rr/after_place.lower4.faces.log 2>&1; echo "faces exit $? in $(( $(date +%s)-s )) s"; tail -6 /tmp/vh/rr/after_place.lower4.faces.log
git checkout -q -- public tests pipeline
echo "status after: $(git status --porcelain | tr '\n' ' '); film back $(git hash-object public/assets/men/vince-head.film.glb); end $(TZ=America/Boise date '+%-I:%M:%S %p')"; echo DONE; } > $L 2>&1
