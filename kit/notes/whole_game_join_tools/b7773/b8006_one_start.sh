#!/bin/sh
# B8006 (3): ONE start in the standing tree: step 1 (the diff put in), the ONE scratch commit made without
# moving HEAD, step 2 (type check), step 3 (tests/copy.seated.test.ts), step 4 (tests/page.test.ts), step 6
# (the diff taken out). No step 5 (the still is not in this start). No retry of any step, whatever its end.
# Run once, from this file, after the push of this file. Logs go to /dev/shm/b7998/run (memory).
T=/home/user/workspace/VR-Poker
N=/home/user/workspace/VR-Poker-hb/kit/notes/whole_game_join_tools/b7773
W=/dev/shm/b7998/run
L=$W/start.log
D=$N/b7998_refused_sentence.diff
DSHA=21f68aae3b7343f3d70d382cf423550381c0155c3f3a7c33f702bcdff5e8bf1d
HEADSHA=07307998cb2eca1b0b812caa47e09c7a6c1c002a
BR=refs/heads/scratch/joiner-b7998-refused-sentence
FILES="index.html src/core/world.ts src/main.ts src/ui/page/page.ts"
BEFORE="41371e77830ece329de39dafcd2072b17b2d543d8b764b908a13fde410d46b12 fa6a91ca4f0488d451e18c2113c95a07b7b08cade3ac85cdf0defbaee7cd59f9 28fd6a5180bb58b8bfe507bcca65d22351f5cd5f258c51dbec8d269554287fa1 5d5fb6fc0fe0e6c7ae101b690610a6f39591a85f17e0c5006cccf0e92834509b"
AFTER="2f26b7469dda42c8028b4674caf00bbd6b113f66f874347d7980bfb308258333 ae9bb190e8e01e4cf90b4f943761c777938f4fbc1b5833e2b986af8bd7c565a6 88aa4bea65406ed985e28e6576660a0db3ea951e8177635106a34d3725ef2fe1 0386cd7f854a3da2d7a221a4066d13024c48a3e6e0ebbce1a52e5a44e31108d5"
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
mem_mb() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
sha() { sha256sum "$1" | cut -c1-64; }
four() { for f in $FILES; do printf '%s ' "$(sha $f)"; done | sed 's/ $//'; }
all() { find dist -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-64; }
cnt() { pgrep -c "$1"; }
vit() { pgrep -fc 'vitest run'; }
gate() { [ "$(mem_mb)" -ge 3000 ] && [ "$(free_mb)" -ge 1640 ] && [ "$(vit)" = 0 ] && [ "$(cnt chrome)" = 0 ] && [ ! -e $W/stop ]; }
sample() { ( while :; do m=$(mem_mb); r=$(free_mb); echo "$m $r"; [ "$r" -lt 1600 ] && { echo STOP > $W/stop; pkill -f 'vitest run'; pkill -f 'tsc --noEmit'; }; sleep 0.5; done ) > "$1" 2>/dev/null & S=$!; }
least() { sort -n -k"$2" "$1" | head -1 | cut -d' ' -f"$2"; }
wrote() { find /home /tmp /root /var/tmp -type f -newer "$1" ! -newer "$2" 2>/dev/null | sort > "$3"; }
secs() { echo "$2 - $1" | bc | cut -c1-7; }
cd $T || exit 9
[ -e $L ] && { echo "a log is there already: this start was made; no second"; exit 7; }
mkdir -p $W/tmp
S=
# Step 6, the putting back: by this trap, on EXIT, INT and TERM, set BEFORE step 1 (B8006 (2)(1)).
putback() {
  trap - EXIT INT TERM
  [ -n "$S" ] && kill $S 2>/dev/null
  [ "$(vit)" = 0 ] || { pkill -f 'vitest run'; sleep 2; echo "a test run left stopped; now $(vit)" >> $L; }
  [ "$(cnt chrome)" = 0 ] || { pkill chrome; sleep 2; echo "chrome left by the run stopped; chrome now $(cnt chrome)" >> $L; }
  touch $W/mark.5
  if [ -e $W/applied ]; then
    s=$(date +%s.%N)
    timeout -k 3 10 git apply -R -p1 $D >> $L 2>&1
    x=$?
    e=$(date +%s.%N)
    echo "STEP 6 put back $(now) exit $x secs $(secs $s $e)" >> $L
    [ $x = 0 ] && rm -f $W/applied
  else
    echo "STEP 6 $(now): nothing was put in, nothing to take out" >> $L
  fi
  touch $W/mark.6
  echo "AFTER STEP 6 $(now) four $(four)" >> $L
  echo "AFTER STEP 6 status lines $(git status --short | wc -l) head $(git rev-parse HEAD) dist files $(find dist -type f | wc -l) dist all $(all) root $(free_mb) MB mem $(mem_mb) MB chrome $(cnt chrome) vitest $(vit)" >> $L
  if [ "$(four)" = "$BEFORE" ] && [ "$(git status --short | wc -l)" = 0 ] && [ "$(git rev-parse HEAD)" = $HEADSHA ]; then
    echo "THE TREE: status 0 at $HEADSHA, the 4 files as before step 1" >> $L
  else
    echo "THE TREE IS NOT AS BEFORE: STOP, nothing more touched; status: $(git status --short | tr '\n' ' ' | cut -c1-200)" >> $L
  fi
  wrote $W/mark.0 $W/mark.2 $W/wrote.commit
  wrote $W/mark.2 $W/mark.3 $W/wrote.2
  wrote $W/mark.3 $W/mark.4 $W/wrote.3
  wrote $W/mark.4 $W/mark.5 $W/wrote.4
  wrote $W/mark.5 $W/mark.6 $W/wrote.6
  echo "WROTE outside /dev/shm (under /home /tmp /root /var/tmp): step 1 and the commit $(wc -l < $W/wrote.commit) files; step 2 $(wc -l < $W/wrote.2); step 3 $(wc -l < $W/wrote.3); step 4 $(wc -l < $W/wrote.4); step 6 $(wc -l < $W/wrote.6)" >> $L
  echo "END $(now)" >> $L
}
trap putback EXIT
trap 'echo "INT $(now)" >> $L; exit 130' INT
trap 'echo "TERM $(now)" >> $L; exit 143' TERM
touch $W/mark.0 $W/mark.2 $W/mark.3 $W/mark.4
echo "BEGIN $(now) root $(free_mb) MB mem $(mem_mb) MB head $(git rev-parse HEAD) status $(git status --short | wc -l) diff $(sha $D | cut -c1-8) dist files $(find dist -type f | wc -l) dist all $(all) chrome $(cnt chrome) vitest $(vit)" >> $L
echo "BEFORE STEP 1 $(now) four $(four)" >> $L
# Rule 3, before the commit: the approved folder untouched and its 15 files as listed.
APP="$(git status --short references/approved | wc -l) $(cd references/approved && sha256sum -c MANIFEST.sha256 2>/dev/null | grep -c OK)"
echo "APPROVED status lines and OK: $APP" >> $L
[ "$APP" = "0 15" ] || { echo "THE APPROVED FOLDER IS NOT AS LISTED $(now): nothing put in, nothing started" >> $L; exit 8; }
# My own gates: the tree clean and at the hash, the files and the diff the ones named, the branch not there.
[ "$(git rev-parse HEAD)" = $HEADSHA ] && [ "$(git status --short | wc -l)" = 0 ] && [ "$(four)" = "$BEFORE" ] && [ "$(sha $D)" = $DSHA ] && ! git rev-parse -q --verify $BR >/dev/null && gate || { echo "NOT AS NAMED or a floor not held $(now): nothing put in, nothing started" >> $L; exit 6; }
# STEP 1: the diff put in. Cap 10 s.
touch $W/mark.0
git apply --check -p1 $D >> $L 2>&1 || { echo "APPLY CHECK FELL $(now): nothing put in, nothing started" >> $L; exit 5; }
touch $W/applied
s=$(date +%s.%N)
timeout -k 3 10 git apply -p1 $D >> $L 2>&1
x=$?
e=$(date +%s.%N)
echo "STEP 1 put in $(now) exit $x secs $(secs $s $e) status $(git status --short | tr '\n' ' ' | cut -c1-120)" >> $L
echo "AFTER STEP 1 four $(four)" >> $L
[ $x = 0 ] && [ "$(four)" = "$AFTER" ] || { echo "NOT THE NAMED FILES after step 1: no commit, nothing started" >> $L; exit 4; }
# THE COMMIT, ONE, without moving HEAD: an index of its own in memory; one push of that branch alone.
s=$(date +%s.%N)
export GIT_INDEX_FILE=$W/scratch.index
git read-tree $HEADSHA && git add $FILES && TREE=$(git write-tree)
x1=$?
unset GIT_INDEX_FILE
C=
[ $x1 = 0 ] && C=$(git commit-tree $TREE -p $HEADSHA -m "Scratch, not offered, not laid: a refused headset session's sentence drawn on the seated page (B7998 (3), B8006)" -m "The patch of b7991b as written: 8 lines in, 5 out, in index.html, src/core/world.ts, src/main.ts, src/ui/page/page.ts. A trial of nothing of record." -m "Co-authored-by: Perplexity <noreply@perplexity.ai>")
x2=$?
[ -n "$C" ] && git update-ref $BR $C $(printf '%040d' 0)
x3=$?
x4=NOT-MADE
[ -n "$C" ] && [ $x3 = 0 ] && { timeout -k 3 60 git push -q origin $BR:$BR < /dev/null >> $L 2>&1; x4=$?; }
git diff --quiet $C 2>/dev/null
x5=$?
e=$(date +%s.%N)
echo "THE COMMIT $(now) $C tree exit $x1 commit exit $x2 ref exit $x3 push exit $x4; the folder against the commit: diff --quiet exit $x5; secs $(secs $s $e); head $(git rev-parse HEAD); trailers $(git log -1 --format=%B $C 2>/dev/null | grep -c 'Co-authored-by'); author $(git log -1 --format='%an' $C 2>/dev/null); parent $(git log -1 --format='%P' $C 2>/dev/null); stat $(git diff --shortstat $HEADSHA $C 2>/dev/null)" >> $L
[ -n "$C" ] && [ $x4 = 0 ] && [ $x5 = 0 ] || { echo "THE COMMIT IS NOT AS NAMED: nothing started" >> $L; exit 3; }
touch $W/mark.2
# STEP 2: the type check, once. Cap 30 s. Red or cut: stop (steps 3 and 4 not made).
gate || { echo "STEP 2 NOT MADE $(now): a floor not held: root $(free_mb) MB mem $(mem_mb) MB chrome $(cnt chrome) vitest $(vit)" >> $L; exit 2; }
echo "STEP 2 begins $(now) root $(free_mb) MB mem $(mem_mb) MB" >> $L
sample $W/mem.2
s=$(date +%s.%N)
timeout -k 3 30 npx tsc --noEmit > $W/step2.tsc.log 2>&1
x=$?
e=$(date +%s.%N)
kill $S 2>/dev/null; S=
echo "STEP 2 exit $x secs $(secs $s $e) ended $(now) least mem $(least $W/mem.2 1) MB lowest root $(least $W/mem.2 2) MB of $(wc -l < $W/mem.2) samples; log lines $(wc -l < $W/step2.tsc.log)" >> $L
touch $W/mark.3
[ $x = 0 ] || { echo "STEP 2 NOT GREEN: stop; steps 3 and 4 not made" >> $L; exit 1; }
# STEP 3: tests/copy.seated.test.ts, once. Cap 60 s. A red row is written down; step 4 still runs once.
if gate; then
  echo "STEP 3 begins $(now) root $(free_mb) MB mem $(mem_mb) MB" >> $L
  sample $W/mem.3
  s=$(date +%s.%N)
  TMPDIR=$W/tmp timeout -k 5 60 npx vitest run --project unit tests/copy.seated.test.ts --reporter=default --reporter=json --outputFile=$W/step3.json > $W/step3.log 2>&1
  x=$?
  e=$(date +%s.%N)
  kill $S 2>/dev/null; S=
  echo "STEP 3 exit $x secs $(secs $s $e) ended $(now) least mem $(least $W/mem.3 1) MB lowest root $(least $W/mem.3 2) MB of $(wc -l < $W/mem.3) samples; chrome after $(cnt chrome) vitest after $(vit)" >> $L
  [ "$(vit)" = 0 ] || { pkill -f 'vitest run'; sleep 2; echo "a test run left by step 3 stopped; now $(vit)" >> $L; }
else
  echo "STEP 3 NOT MADE $(now): a floor not held: root $(free_mb) MB mem $(mem_mb) MB chrome $(cnt chrome) vitest $(vit)" >> $L
fi
touch $W/mark.4
# STEP 4: tests/page.test.ts, once. Cap 600 s. A cut is said as CUT (exit 124 or 137), not as red.
if gate; then
  echo "STEP 4 begins $(now) root $(free_mb) MB mem $(mem_mb) MB" >> $L
  sample $W/mem.4
  s=$(date +%s.%N)
  TMPDIR=$W/tmp timeout -k 5 600 npx vitest run --project browser tests/page.test.ts --reporter=default --reporter=json --outputFile=$W/step4.json > $W/step4.log 2>&1
  x=$?
  e=$(date +%s.%N)
  kill $S 2>/dev/null; S=
  echo "STEP 4 exit $x secs $(secs $s $e) ended $(now) least mem $(least $W/mem.4 1) MB lowest root $(least $W/mem.4 2) MB of $(wc -l < $W/mem.4) samples; chrome after $(cnt chrome) vitest after $(vit)" >> $L
else
  echo "STEP 4 NOT MADE $(now): a floor not held: root $(free_mb) MB mem $(mem_mb) MB chrome $(cnt chrome) vitest $(vit)" >> $L
fi
exit 0
