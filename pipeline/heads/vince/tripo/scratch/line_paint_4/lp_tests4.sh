#!/bin/bash
# lp_tests4.sh: bars (e3) and (e4) of line_paint_4.bars.txt on the FOURTH make's pair. It is after_place_lower4.sh (the run whose logs are "the log of
# 85a2bb58's own files") with two changes: the made rough file is laid over the two places a placed rough file lies (public/assets/men and built/),
# and the three faces' tests run each alone with its time. 85a2bb58's own eight files are laid over the game tree first, by git show from the commit;
# film is 85a2bb58's own (the make's film is that file byte for byte, checked here by blob). No tsc is run (nothing is named to anyone). No timeout is
# touched. The tree is put back after. Nothing may run beside it. Logs: /tmp/vh/linepaint4/tests.*.log
C=85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7; G=/home/user/workspace/VR-Poker/.git; LP=/tmp/vh/linepaint4; L=$LP/tests.log
if pgrep -f 'chrome|vitest|vite |tsc|gate5' >/dev/null; then echo "something runs; refused" > $L; exit 1; fi
cd /tmp/vh/game || exit 1
{ echo "tree $(git rev-parse HEAD); status before: $(git status --porcelain | tr '\n' ' ')"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
for p in public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/vince-head.film.glb pipeline/heads/vince/tripo/built/vince-head.rough.glb pipeline/heads/vince/tripo/built/fit_head.json pipeline/heads/vince/tripo/shape_pins.json pipeline/heads/vince/tripo/shape_pins.points.json tests/faces.head.vince.test.ts; do
  git --git-dir=$G show $C:$p > $p; echo "laid $p $(git hash-object $p) commit's $(git --git-dir=$G rev-parse $C:$p)"; done
for p in public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/vince-head.rough.glb; do cp $LP/pair/vince-head.rough.glb $p; echo "laid the MADE rough over $p: $(git hash-object $p)"; done
echo "the made film $(git hash-object $LP/pair/vince-head.film.glb) against the film laid $(git hash-object public/assets/men/vince-head.film.glb): $([ "$(git hash-object $LP/pair/vince-head.film.glb)" = "$(git hash-object public/assets/men/vince-head.film.glb)" ] && echo the same || echo NOT THE SAME)"
t=tests/faces.head.vince.test.ts; echo "== $t alone, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); NO_COLOR=1 npx vitest run $t > $LP/tests.head.log 2>&1; echo "$t exit $? in $(( $(date +%s)-s )) s"; tail -6 $LP/tests.head.log
for f in laugh-shapes laugh-squeeze eye-disc-drawn; do t=tests/faces.$f.test.ts; echo "== $t -t Vince alone, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); NO_COLOR=1 npx vitest run $t -t Vince > $LP/tests.$f.log 2>&1; echo "$t exit $? in $(( $(date +%s)-s )) s"; tail -6 $LP/tests.$f.log; done
git checkout -q -- public tests pipeline
echo "status after: $(git status --porcelain | tr '\n' ' '); film back $(git hash-object public/assets/men/vince-head.film.glb); rough back $(git hash-object public/assets/men/vince-head.rough.glb); end $(TZ=America/Boise date '+%-I:%M:%S %p')"
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"; echo DONE; } > $L 2>&1
