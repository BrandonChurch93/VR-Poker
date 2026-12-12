#!/bin/bash
# B7018 (1): three starts on Z133 07307998, one at a time, the cheapest first: the placer alone, the draws on rough, the headset file alone.
# The tip's standing dist is moved to /dev/shm and Z133's dist of 6:34 AM (kept in /dev/shm, stamp 07307998, no changes) is put in its place; both put back at the end. No build.
# No start under 1,640 MB of root; a start is killed at 1,600. A start that ends by its bound alone (exit 124) stops the list.
Z=07307998cb2eca1b0b812caa47e09c7a6c1c002a; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
cd /home/user/workspace/VR-Poker || exit 9
D=/dev/shm/b6986; L=$D/seq32.log
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
cnt() { pgrep -fc "$1" 2>/dev/null || true; }
[ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "NOT BEGUN: head is not the tip" >> $L; exit 1; }
[ "$(git status --short | wc -l)" = "0" ] || { echo "NOT BEGUN: status not 0" >> $L; exit 1; }
[ "$(cnt chrome)" = "0" ] || { echo "NOT BEGUN: a chrome stands" >> $L; exit 1; }
[ "$(cnt 'vitest run')" = "0" ] || { echo "NOT BEGUN: a vitest stands" >> $L; exit 1; }
[ -d $D/dist_Z133 ] && grep -q "$Z" $D/stamp_Z133.json || { echo "NOT BEGUN: Z133's dist is not kept" >> $L; exit 1; }
f=$(free_mb); [ "$f" -lt 1640 ] && { echo "NOT BEGUN (root $f MB under 1,640) $(now)" >> $L; exit 1; }
n0=$(find dist -type f | wc -l)
echo "BEGIN $(now) root $f MB tip dist files $n0 index $(sha256sum dist/index.html | cut -c1-16)" >> $L
cp dist.stamp.json $D/stamp_KEEP.json && mv dist $D/dist_KEEP || { echo "STOP: the dist was not moved" >> $L; exit 1; }
git checkout -q --detach $Z || echo "STOP: checkout of Z133 failed" >> $L
mv $D/dist_Z133 dist && cp $D/stamp_Z133.json dist.stamp.json
echo "ON $(git rev-parse HEAD) status $(git status --short | wc -l) dist files $(find dist -type f | wc -l) index $(sha256sum dist/index.html | cut -c1-16) stamp $(tr -d '\n' < dist.stamp.json | cut -c1-150) root $(free_mb) MB $(now)" >> $L
STOP=0
run() { # name bound browser(0/1) command...
  local name=$1 bound=$2 br=$3; shift 3
  [ "$STOP" = 1 ] && { echo "NOT BEGUN $name (the list was stopped)" >> $L; return; }
  [ "$(git rev-parse HEAD)" = "$Z" ] || { echo "NOT BEGUN $name (head is not Z133)" >> $L; STOP=1; return; }
  local f=$(free_mb); [ "$f" -lt 1640 ] && { echo "NOT BEGUN $name (root $f MB under 1,640) $(now)" >> $L; STOP=1; return; }
  [ "$br" = 1 ] && sleep 10
  local b=$(now) s=$(date +%s.%N)
  timeout -k 10 $bound "$@" > $D/$name.log 2>&1 & local pid=$!
  while kill -0 $pid 2>/dev/null; do if [ "$(free_mb)" -lt 1600 ]; then pkill -TERM -P $pid; kill $pid; echo "KILLED $name (root under 1,600) $(now)" >> $L; STOP=1; fi; sleep 2; done
  wait $pid; local x=$?
  local e=$(date +%s.%N)
  [ "$x" = 124 ] && { STOP=1; pkill -f 'vitest run' 2>/dev/null; sleep 2; pkill -f chrome 2>/dev/null; sleep 2; }
  echo "START $name exit $x begun $b ended $(now) secs $(echo "$e - $s" | bc | cut -c1-8) bound $bound root at start $f MB head $(git rev-parse HEAD | cut -c1-8) status $(git status --short | wc -l) chrome after $(cnt chrome)" >> $L
}
J="--reporter=default --reporter=json"
run placer 60 0 npx vitest run --project nights tests/ui.placer-budget.test.ts $J --outputFile=$D/placer.json
run draws 120 1 env VRPOKER_AGENT=whole_game_joiner node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough
run headset 600 1 npx vitest run --project browser tests/engine.headset.test.ts $J --outputFile=$D/headset.json
[ -z "$(git status --short)" ] || { git status --short | head -5 | cut -c1-120 >> $L; git checkout -q -- .; }
git checkout -q --detach $TIP
[ -d dist ] && { mv dist $D/dist_Z133; cp dist.stamp.json $D/stamp_Z133.json; }
mv $D/dist_KEEP dist && cp $D/stamp_KEEP.json dist.stamp.json && rm -f $D/stamp_KEEP.json
echo "TIP BACK $(now) head $(git rev-parse HEAD) status $(git status --short | wc -l) index $(sha256sum dist/index.html | cut -c1-16) files $(find dist -type f | wc -l) of $n0 root $(free_mb) MB chrome $(cnt chrome) stopped $STOP" >> $L
echo "END $(now)" >> $L
