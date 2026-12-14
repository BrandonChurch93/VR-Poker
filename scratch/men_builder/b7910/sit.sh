#!/bin/bash
# sit.sh: B7915 4, the one sitting, (i) to (v) chained. No retry of either start. Nothing mended.
# The men's builder, Dec 14. Run once, in the foreground, its words to sit.log beside it.
cd /home/user/workspace/VR-Poker || exit 90
D=/dev/shm/men_builder-b6106/b7910
CUT=6e1b70524cea692eac11935d1233cc8ba7d900c8
HB=scratch/men_builder-b7162-top
PAT='vitest|tsc --noEmit|playwright'
now() { TZ=America/Boise date '+%I:%M:%S %p'; }
root() { df -BM --output=avail / | tail -1 | tr -dc 0-9; }
mem() { awk '/MemAvailable/{printf "%d", $2/1024}' /proc/meminfo; }
vite() { du -sk node_modules/.vite 2>/dev/null | cut -f1; }
mkdir -p $D/tmp
echo "SIT begins $(now)"

# (i) before
S=$(git status --short | wc -l); A=$(git status --short references/approved | wc -l); P=$(pgrep -fc "$PAT")
H0=$(git rev-parse HEAD); B0=$(git symbolic-ref --short -q HEAD); T0=$(git hash-object tests/men.topuprise.test.ts)
echo "(i) status $S lines; approved $A lines; pgrep $P; HEAD $H0; branch $B0; topuprise $T0; / $(root) MB; memory $(mem) MB; node_modules/.vite $(vite) KB"
[ "$S" = 0 ] && [ "$A" = 0 ] && [ "$P" = 0 ] && [ "$B0" = "$HB" ] && [ "${H0:0:8}" = de06a74e ] || { echo "ABORT before the checkout: (i) does not hold. Nothing moved."; exit 91; }
[ "$(root)" -ge 1640 ] && [ "$(mem)" -ge 1640 ] || { echo "ABORT before the checkout: a gate under 1,640 MB. Nothing moved."; exit 92; }

# (v) the way back, whatever the ends
OUT=0
putback() {
  [ "$OUT" = 1 ] || return 0
  OUT=0
  echo "(v) before going back: status $(git status --short | wc -l) lines; HEAD $(git rev-parse HEAD)"
  git checkout -q "$HB"; echo "(v) checkout back exit $? at $(now)"
  echo "(v) HEAD $(git rev-parse HEAD); branch $(git symbolic-ref --short -q HEAD); status $(git status --short | wc -l) lines; approved $(git status --short references/approved | wc -l) lines; topuprise $(git hash-object tests/men.topuprise.test.ts); / $(root) MB; memory $(mem) MB; pgrep $(pgrep -fc "$PAT"); node_modules/.vite $(vite) KB"
  echo "(v) as written down: HEAD $([ "$(git rev-parse HEAD)" = "$H0" ] && echo SAME || echo DIFFERS); branch $([ "$(git symbolic-ref --short -q HEAD)" = "$B0" ] && echo SAME || echo DIFFERS); topuprise $([ "$(git hash-object tests/men.topuprise.test.ts)" = "$T0" ] && echo SAME || echo DIFFERS)"
}
trap putback EXIT
trap 'echo "SIGNAL at $(now)"; exit 99' INT TERM HUP

# (ii) the cut out, detached, no local branch
OUT=1
git checkout -q --detach $CUT; E=$?
H1=$(git rev-parse HEAD)
echo "(ii) checkout exit $E at $(now); HEAD $H1; branch '$(git symbolic-ref --short -q HEAD)'; status $(git status --short | wc -l) lines; topuprise in the tree: $([ -e tests/men.topuprise.test.ts ] && echo yes || echo no)"
[ "$E" = 0 ] && [ "$H1" = "$CUT" ] || { echo "the cut is not out: no start."; exit 93; }

gate() { local r=$(root) m=$(mem) p=$(pgrep -fc "$PAT"); echo "gate: / $r MB; memory $m MB; pgrep $p"; [ "$r" -ge 1640 ] && [ "$m" -ge 1640 ] && [ "$p" = 0 ]; }
run() { # run <name> <bound s> <print> <command...>; one process; watched each second; stopped under 1,600 MB on /
  local name=$1 bound=$2 out=$3; shift 3
  local t0=$(date +%s.%N) lowr=99999 lowm=99999 stop="" r m
  echo "$name BEGINS $(now); / $(root) MB; memory $(mem) MB; bound $bound s"
  NO_COLOR=1 TMPDIR=$D/tmp timeout -k 10 "$bound" "$@" > "$out" 2>&1 &
  local pid=$!
  while kill -0 $pid 2>/dev/null; do
    r=$(root); m=$(mem); [ "$r" -lt "$lowr" ] && lowr=$r; [ "$m" -lt "$lowm" ] && lowm=$m
    if [ "$r" -lt 1600 ] && [ -z "$stop" ]; then stop="STOPPED at / $r MB;"; pkill -TERM -P $pid; kill $pid; fi
    sleep 1
  done
  wait $pid; local e=$?
  echo "$name ENDS $(now); exit $e; seconds $(awk -v a=$t0 -v b=$(date +%s.%N) 'BEGIN{printf "%.2f", b-a}'); lowest / $lowr MB; least memory $lowm MB; $stop / after $(root) MB; memory after $(mem) MB; print $out: $(wc -l < "$out") lines, $(wc -c < "$out") bytes"
  return $e
}

# (iii) START 1, once
if gate; then run "START 1 (npx tsc --noEmit)" 120 $D/tsc.txt npx tsc --noEmit; echo "START 1 error lines: $(grep -c 'error TS' $D/tsc.txt)"; else echo "START 1 NOT STARTED: a gate does not hold"; : > $D/tsc.txt; fi

# (iv) START 2, once, whatever START 1's end; the one way out: a syntax error (TS1xxx) in src or in the count's own files
SYN=$(grep -cE '^(src/|tests/men\.padsin)[^ ]*\([0-9,]+\): error TS1[0-9]{3}:' $D/tsc.txt)
if [ "$SYN" != 0 ]; then echo "START 2 NOT STARTED: START 1 reads $SYN syntax error lines (TS1xxx) in src or the count's files: the test file cannot load"
elif gate; then run "START 2 (npx vitest run tests/men.padsin.test.ts)" 360 $D/railcount.cut.txt npx vitest run tests/men.padsin.test.ts
else echo "START 2 NOT STARTED: a gate does not hold"; fi

echo "written: node_modules/.vite $(vite) KB; $D/tmp holds $(find $D/tmp -type f | wc -l) files, $(du -sk $D/tmp | cut -f1) KB"
putback
echo "SIT ends $(now)"
