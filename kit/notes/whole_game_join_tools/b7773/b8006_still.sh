#!/bin/sh
# B8006 (3), (4)(b): the still's sitting. NOT STARTED: it waits on the lead's read and word.
# ONE start in the standing tree: the diff put in (the folder must then BE the scratch commit f5509995),
# b8006_still.mjs run once (cap 120 s), the diff taken out by a trap. No commit, no test, no retry.
T=/home/user/workspace/VR-Poker
N=/home/user/workspace/VR-Poker-hb/kit/notes/whole_game_join_tools/b7773
W=/dev/shm/b7998/still
L=$W/still.log
D=$N/b7998_refused_sentence.diff
M=$N/b8006_still.mjs
DSHA=21f68aae3b7343f3d70d382cf423550381c0155c3f3a7c33f702bcdff5e8bf1d
HEADSHA=07307998cb2eca1b0b812caa47e09c7a6c1c002a
COMMIT=f5509995bc7717c6b0d87b4be304499497bc819f
FILES="index.html src/core/world.ts src/main.ts src/ui/page/page.ts"
BEFORE="41371e77830ece329de39dafcd2072b17b2d543d8b764b908a13fde410d46b12 fa6a91ca4f0488d451e18c2113c95a07b7b08cade3ac85cdf0defbaee7cd59f9 28fd6a5180bb58b8bfe507bcca65d22351f5cd5f258c51dbec8d269554287fa1 5d5fb6fc0fe0e6c7ae101b690610a6f39591a85f17e0c5006cccf0e92834509b"
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
mem_mb() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
sha() { sha256sum "$1" | cut -c1-64; }
four() { for f in $FILES; do printf '%s ' "$(sha $f)"; done | sed 's/ $//'; }
all() { find dist -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-64; }
cnt() { pgrep -c "$1"; }
vit() { pgrep -fc 'vitest run'; }
gate() { [ "$(mem_mb)" -ge 3000 ] && [ "$(free_mb)" -ge 1640 ] && [ "$(vit)" = 0 ] && [ "$(cnt chrome)" = 0 ]; }
sample() { ( while :; do m=$(mem_mb); r=$(free_mb); echo "$m $r"; [ "$r" -lt 1600 ] && { echo STOP > $W/stop; pkill -f 'input-type=module'; }; sleep 0.5; done ) > "$1" 2>/dev/null & S=$!; }
least() { sort -n -k"$2" "$1" | head -1 | cut -d' ' -f"$2"; }
wrote() { find /home /tmp /root /var/tmp -type f -newer "$1" ! -newer "$2" 2>/dev/null | sort > "$3"; }
secs() { echo "$2 - $1" | bc | cut -c1-7; }
cd $T || exit 9
[ -e $L ] && { echo "a log is there already: this sitting was made; no second"; exit 7; }
mkdir -p $W/tmp
S=
# The putting back: by this trap, on EXIT, INT and TERM, set BEFORE the diff is put in.
putback() {
  trap - EXIT INT TERM
  [ -n "$S" ] && kill $S 2>/dev/null
  pkill -f 'input-type=module' 2>/dev/null && { sleep 1; echo "the still's node left stopped" >> $L; }
  [ "$(cnt chrome)" = 0 ] || { pkill chrome; sleep 2; echo "chrome left by the run stopped; chrome now $(cnt chrome)" >> $L; }
  touch $W/mark.2
  if [ -e $W/applied ]; then
    s=$(date +%s.%N)
    timeout -k 3 10 git apply -R -p1 $D >> $L 2>&1
    x=$?
    e=$(date +%s.%N)
    echo "PUT BACK $(now) exit $x secs $(secs $s $e)" >> $L
    [ $x = 0 ] && rm -f $W/applied
  else
    echo "PUT BACK $(now): nothing was put in, nothing to take out" >> $L
  fi
  touch $W/mark.3
  echo "AFTER THE PUT BACK $(now) four $(four)" >> $L
  echo "AFTER THE PUT BACK status lines $(git status --short | wc -l) head $(git rev-parse HEAD) dist files $(find dist -type f | wc -l) dist all $(all) root $(free_mb) MB mem $(mem_mb) MB chrome $(cnt chrome) vitest $(vit)" >> $L
  if [ "$(four)" = "$BEFORE" ] && [ "$(git status --short | wc -l)" = 0 ] && [ "$(git rev-parse HEAD)" = $HEADSHA ]; then
    echo "THE TREE: status 0 at $HEADSHA, the 4 files as before" >> $L
  else
    echo "THE TREE IS NOT AS BEFORE: STOP, nothing more touched; status: $(git status --short | tr '\n' ' ' | cut -c1-200)" >> $L
  fi
  wrote $W/mark.0 $W/mark.1 $W/wrote.in
  wrote $W/mark.1 $W/mark.2 $W/wrote.still
  wrote $W/mark.2 $W/mark.3 $W/wrote.out
  echo "WROTE outside /dev/shm (under /home /tmp /root /var/tmp): the putting in $(wc -l < $W/wrote.in) files; the still $(wc -l < $W/wrote.still); the putting back $(wc -l < $W/wrote.out)" >> $L
  echo "END $(now)" >> $L
}
trap putback EXIT
trap 'echo "INT $(now)" >> $L; exit 130' INT
trap 'echo "TERM $(now)" >> $L; exit 143' TERM
touch $W/mark.0 $W/mark.1
echo "BEGIN $(now) root $(free_mb) MB mem $(mem_mb) MB head $(git rev-parse HEAD) status $(git status --short | wc -l) diff $(sha $D | cut -c1-8) script $(sha $M | cut -c1-8) dist files $(find dist -type f | wc -l) dist all $(all) chrome $(cnt chrome) vitest $(vit)" >> $L
echo "BEFORE four $(four)" >> $L
[ "$(git rev-parse HEAD)" = $HEADSHA ] && [ "$(git status --short | wc -l)" = 0 ] && [ "$(four)" = "$BEFORE" ] && [ "$(sha $D)" = $DSHA ] && git cat-file -e $COMMIT && gate || { echo "NOT AS NAMED or a floor not held $(now): nothing put in, nothing started" >> $L; exit 6; }
git apply --check -p1 $D >> $L 2>&1 || { echo "APPLY CHECK FELL $(now): nothing put in, nothing started" >> $L; exit 5; }
touch $W/applied
timeout -k 3 10 git apply -p1 $D >> $L 2>&1
x=$?
git diff --quiet $COMMIT
q=$?
echo "PUT IN $(now) exit $x; the folder against $COMMIT: diff --quiet exit $q; four $(four)" >> $L
[ $x = 0 ] && [ $q = 0 ] || { echo "THE FOLDER IS NOT THE SCRATCH COMMIT: nothing started" >> $L; exit 4; }
touch $W/mark.1
gate || { echo "THE STILL NOT MADE $(now): a floor not held: root $(free_mb) MB mem $(mem_mb) MB chrome $(cnt chrome) vitest $(vit)" >> $L; exit 2; }
echo "THE STILL begins $(now) root $(free_mb) MB mem $(mem_mb) MB" >> $L
sample $W/mem.still
s=$(date +%s.%N)
OUT=$W COMMIT=$COMMIT TMPDIR=$W/tmp timeout -k 5 120 node --input-type=module - < $M > $W/still.node.log 2>&1
x=$?
e=$(date +%s.%N)
kill $S 2>/dev/null; S=
echo "THE STILL exit $x secs $(secs $s $e) ended $(now) least mem $(least $W/mem.still 1) MB lowest root $(least $W/mem.still 2) MB of $(wc -l < $W/mem.still) samples; chrome after $(cnt chrome); picture $(ls -l $W/seated_refused.png 2>/dev/null | awk '{print $5}') bytes sha256 $(sha $W/seated_refused.png 2>/dev/null); json $(ls -l $W/seated_refused.json 2>/dev/null | awk '{print $5}') bytes; node log lines $(wc -l < $W/still.node.log)" >> $L
exit 0
