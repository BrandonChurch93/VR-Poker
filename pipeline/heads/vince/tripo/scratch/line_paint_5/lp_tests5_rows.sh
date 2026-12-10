#!/bin/bash
# lp_tests5_rows.sh: a read beside bar (7), which the logs of record cannot give row by row (they print a mark for 2 of the 27 faces' rows).
# The three faces' tests -t Vince, each alone, with --reporter=verbose (a mark line for every row), on the fifth make's pair alone, laid as lp_tests5.sh lays it; 85a2bb58's own files are NOT run again here: their mark
# lines are read from the logs lp_tests4_rows.sh wrote today (/tmp/vh/linepaint4/tests.rows.placed.<file>.log), the one change against lp_tests4_rows.sh. No timeout is touched; no test file is changed. The tree is put back after.
# Nothing may run beside it. Logs: /tmp/vh/linepaint5/tests.rows.<made|placed>.<file>.log; the print is this script's own output.
C=85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7; G=/home/user/workspace/VR-Poker/.git; LP=/tmp/vh/linepaint5
if pgrep -f 'chrome|vitest|vite |tsc|gate5' >/dev/null; then echo "something runs; refused"; exit 1; fi
cd /tmp/vh/game || exit 1
echo "tree $(git rev-parse HEAD); status before: $(git status --porcelain | tr '\n' ' ')"
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
for p in public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/vince-head.film.glb pipeline/heads/vince/tripo/built/vince-head.rough.glb pipeline/heads/vince/tripo/built/fit_head.json pipeline/heads/vince/tripo/shape_pins.json pipeline/heads/vince/tripo/shape_pins.points.json tests/faces.head.vince.test.ts; do
  git --git-dir=$G show $C:$p > $p; echo "laid $p $(git hash-object $p) commit's $(git --git-dir=$G rev-parse $C:$p)"; done
m () { grep -E "^\s+(✓|×|↓) " "$@" | sed -E 's/ +[0-9]+ms$//; s/^\s+//'; }
for who in made; do
  for p in public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/vince-head.rough.glb; do
    if [ $who = made ]; then cp $LP/pair/vince-head.rough.glb $p; else git --git-dir=$G show $C:$p > $p; fi; echo "$who: rough laid at $p: $(git hash-object $p)"; done
  for f in laugh-shapes laugh-squeeze eye-disc-drawn; do t=tests/faces.$f.test.ts; echo "== $who: $t -t Vince --reporter=verbose alone, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s)
    NO_COLOR=1 npx vitest run $t -t Vince --reporter=verbose > $LP/tests.rows.$who.$f.log 2>&1; echo "exit $? in $(( $(date +%s)-s )) s; $(grep -E '^ +Tests ' $LP/tests.rows.$who.$f.log)"; done
done
git checkout -q -- public tests pipeline
echo "status after: $(git status --porcelain | tr '\n' ' '); film back $(git hash-object public/assets/men/vince-head.film.glb); rough back $(git hash-object public/assets/men/vince-head.rough.glb); end $(TZ=America/Boise date '+%-I:%M:%S %p')"
echo "AFTER: mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
echo; echo "== the mark lines, row by row (time and leading blanks struck off; no line is cut), placed against made"
for f in laugh-shapes laugh-squeeze eye-disc-drawn; do m /tmp/vh/linepaint4/tests.rows.placed.$f.log > /dev/shm/vh_rp.txt; m $LP/tests.rows.made.$f.log > /dev/shm/vh_rm.txt
  if cmp -s /dev/shm/vh_rp.txt /dev/shm/vh_rm.txt; then echo "-- $f: placed $(wc -l < /dev/shm/vh_rp.txt) mark lines, made $(wc -l < /dev/shm/vh_rm.txt), cmp says THE SAME; marks counted: $(awk '{print $1}' /dev/shm/vh_rm.txt | sort | uniq -c | tr '\n' ' ')"; else echo "-- $f: placed $(wc -l < /dev/shm/vh_rp.txt) mark lines, made $(wc -l < /dev/shm/vh_rm.txt), cmp says THEY DIFFER; diff (placed <, made >):"; diff /dev/shm/vh_rp.txt /dev/shm/vh_rm.txt; fi
  echo "   the made log's mark lines, whole:"; cat /dev/shm/vh_rm.txt; done
rm -f /dev/shm/vh_rp.txt /dev/shm/vh_rm.txt; echo DONE
