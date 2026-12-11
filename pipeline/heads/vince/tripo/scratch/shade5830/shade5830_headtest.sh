#!/bin/bash
# shade5830_headtest.sh -- step 3 of shade5830_words.txt (bar Q3): fold2c_headtest.sh (which stays as pushed on scratch/vince_head_second-fold2) with the made file and the out folder of the trial "shade 5830" in the form C build's stead and no other change; so it also runs the two faces tests named below, which are no bar of this trial. NOT RUN before the lead's word on the make. The files of 85a2bb58 itself
# (git show, not /tmp) are laid over the game tree; then the made film /dev/shm/shade5830/pair/vince-head.film.glb over the tree's two
# film files; then the test file of agent/head-vince-own-peak-rows (git show) over tests/faces.head.vince.test.ts in that tree
# alone. The head's test is run once; then tests/faces.laugh-shapes.test.ts and tests/faces.laugh-squeeze.test.ts with -t Vince
# (no draw: faces.eye-disc-drawn is NOT RUN). The tree is put back. Nothing may run beside it. No timeout is touched.
# While a test lives, this script's own shell reads MemAvailable from /proc/meminfo once a second (builtins only) and keeps the low.
C=85a2bb585ddb8fcd8b0025dfdcc62ef58a99d4c7; T=refs/heads/agent/head-vince-own-peak-rows; G=/home/user/workspace/VR-Poker/.git
M=/dev/shm/shade5830/pair/vince-head.film.glb; O=/dev/shm/shade5830; L=$O/headtest.log
if pgrep -f 'chrome|vitest|vite |tsc|gate5' >/dev/null; then echo "something runs; refused" > $L; exit 1; fi
r0=$(df -m / | awk 'NR==2{print $4}'); if [ "$r0" -lt 1645 ]; then echo "root $r0 MB reads under 1,645 MB: not run" > $L; exit 1; fi
cd /tmp/vh/game || exit 1
[ -p $O/tick ] || mkfifo $O/tick; exec 9<>$O/tick; low=999999
mem () { local k v u; while read -r k v u; do if [ "$k" = "MemAvailable:" ]; then MEM=$((v / 1024)); return; fi; done < /proc/meminfo; }
run () { "$@" & local pid=$! m; while kill -0 $pid 2>/dev/null; do mem; [ "$MEM" -lt "$low" ] && low=$MEM; read -t 1 -u 9 m; done; wait $pid; }
disk () { echo "root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, memory available $(mem; echo $MEM) MB"; }
{ echo "tree $(git rev-parse HEAD); status before: $(git status --porcelain | tr '\n' ' ')"; echo "before: $(disk); start $(TZ=America/Boise date '+%-I:%M:%S %p')"
for p in public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb pipeline/heads/vince/tripo/built/vince-head.film.glb pipeline/heads/vince/tripo/built/vince-head.rough.glb pipeline/heads/vince/tripo/built/fit_head.json pipeline/heads/vince/tripo/shape_pins.json pipeline/heads/vince/tripo/shape_pins.points.json; do
  git --git-dir=$G show $C:$p > $p; echo "laid $p $(git hash-object $p) commit's $(git --git-dir=$G rev-parse $C:$p)"; done
for p in public/assets/men/vince-head.film.glb pipeline/heads/vince/tripo/built/vince-head.film.glb; do cp $M $p; echo "laid THE MADE FILM over $p: $(git hash-object $p), $(stat -c %s $p) B"; done
t=tests/faces.head.vince.test.ts; git --git-dir=$G show $T:$t > $t; echo "laid the standing rows' $t $(git hash-object $t) branch's $(git --git-dir=$G rev-parse $T:$t) at $(git --git-dir=$G rev-parse $T)"
echo "== $t, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); low=999999; run env NO_COLOR=1 npx vitest run $t > $O/headtest.head.log 2>&1; echo "$t exit $? in $(( $(date +%s)-s )) s; memory's low while it ran: $low MB; $(disk)"; tail -6 $O/headtest.head.log
echo "== faces.laugh-shapes and faces.laugh-squeeze -t Vince, start $(TZ=America/Boise date '+%-I:%M:%S %p')"; s=$(date +%s); low=999999; run env NO_COLOR=1 npx vitest run tests/faces.laugh-shapes.test.ts tests/faces.laugh-squeeze.test.ts -t Vince > $O/headtest.faces.log 2>&1; echo "faces exit $? in $(( $(date +%s)-s )) s; memory's low while it ran: $low MB; $(disk)"; tail -6 $O/headtest.faces.log
git checkout -q -- public tests pipeline
echo "status after: $(git status --porcelain | tr '\n' ' '); film back $(git hash-object public/assets/men/vince-head.film.glb); after: $(disk); end $(TZ=America/Boise date '+%-I:%M:%S %p')"; echo DONE; } > $L 2>&1
