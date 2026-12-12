#!/bin/bash
# B6986 (2): the join's gates on Z133 07307998 (0743e0b4 + the engine's owner's a5da067f6), one start at a time, in the standing tree.
# The tip's standing dist is moved to /dev/shm and put back at the end; logs go to /dev/shm/b6986. No start under 1,640 MB of root; a start is killed at 1,600.
# A start that ends by its bound alone (exit 124) stops the list. Reds (exit 1) are readings and do not stop it.
Z=07307998cb2eca1b0b812caa47e09c7a6c1c002a; TIP=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5
cd /home/user/workspace/VR-Poker || exit 9
D=/dev/shm/b6986; mkdir -p $D; L=$D/seq31.log
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
cnt() { pgrep -fc "$1" 2>/dev/null || true; }
[ "$(git rev-parse HEAD)" = "$TIP" ] || { echo "NOT BEGUN: head is not the tip" >> $L; exit 1; }
[ "$(git status --short | wc -l)" = "0" ] || { echo "NOT BEGUN: status not 0" >> $L; exit 1; }
[ "$(cnt chrome)" = "0" ] || { echo "NOT BEGUN: a chrome stands" >> $L; exit 1; }
[ "$(cnt 'vitest run')" = "0" ] || { echo "NOT BEGUN: a vitest stands" >> $L; exit 1; }
f=$(free_mb); [ "$f" -lt 1640 ] && { echo "NOT BEGUN (root $f MB under 1,640) $(now)" >> $L; exit 1; }
n0=$(find dist -type f | wc -l)
echo "BEGIN $(now) root $f MB tip dist files $n0 index $(sha256sum dist/index.html | cut -c1-16)" >> $L
cp dist.stamp.json $D/stamp_KEEP.json && mv dist $D/dist_KEEP || { echo "STOP: the dist was not moved" >> $L; exit 1; }
git checkout -q --detach $Z || { echo "STOP: checkout of Z133 failed" >> $L; }
echo "ON $(git rev-parse HEAD) status $(git status --short | wc -l) root $(free_mb) MB $(now)" >> $L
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
run tsc 60 0 npx tsc --noEmit
run three_dealjoin 128 0 npx vitest run --project unit tests/table.dealjoin.test.ts $J --outputFile=$D/three_dealjoin.json
run three_economy 135 0 npx vitest run --project unit tests/shop.economy-stress.test.ts $J --outputFile=$D/three_economy.json
run three_playthrough 113 0 npx vitest run --project unit tests/hands.playthrough.test.ts $J --outputFile=$D/three_playthrough.json
run build 60 0 npm run build
echo "DIST Z133 files $(find dist -type f 2>/dev/null | wc -l) MB $(du -sm dist 2>/dev/null | cut -f1) stamp $(tr -d '\n' < dist.stamp.json 2>/dev/null | cut -c1-230)" >> $L
run hostcheck 60 1 node tools/hostcheck.mjs --skip-build --strict
run reload 840 1 npx vitest run --project browser tests/page.b3635-reload.test.ts $J --outputFile=$D/reload.json
run contextlost 675 1 npx vitest run --project browser tests/page.contextlost.test.ts $J --outputFile=$D/contextlost.json
if [ "$STOP" = 0 ]; then echo $Z > /tmp/RH.sha; run made 741 1 sh /tmp/made_h.sh; echo $TIP > /tmp/RH.sha
  echo "MADE $(cat /tmp/made_h.done 2>/dev/null | cut -c1-120) | status lines $(wc -l < /tmp/made_h.status 2>/dev/null) | $(grep -c '^rc 0' /tmp/made_h.log) rc 0 of $(grep -c '^rc ' /tmp/made_h.log) | $(grep 'approved status' /tmp/made_h.log | cut -c1-60)" >> $L; fi
# the tip put back; Z133's dist kept in /dev/shm
[ -z "$(git status --short)" ] || { git status --short | head -5 | cut -c1-120 >> $L; git checkout -q -- .; }
git checkout -q --detach $TIP
[ -d dist ] && { rm -rf $D/dist_Z133; mv dist $D/dist_Z133; cp dist.stamp.json $D/stamp_Z133.json; }
mv $D/dist_KEEP dist && cp $D/stamp_KEEP.json dist.stamp.json && rm -f $D/stamp_KEEP.json
echo "TIP BACK $(now) head $(git rev-parse HEAD) status $(git status --short | wc -l) index $(sha256sum dist/index.html | cut -c1-16) files $(find dist -type f | wc -l) of $n0 root $(free_mb) MB chrome $(cnt chrome) stopped $STOP" >> $L
echo "END $(now)" >> $L
