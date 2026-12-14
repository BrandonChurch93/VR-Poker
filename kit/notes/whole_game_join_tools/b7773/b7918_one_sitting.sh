#!/bin/sh
# B7918 (4): ONE sitting of two starts in the standing tree, both diffs applied uncommitted, then put back.
# Start one: the type check. Start two: the 3 test files. No retry of either, whatever its end.
# Run once, from this file, after the push of this file. Logs go to /dev/shm (memory).
T=/home/user/workspace/VR-Poker
N=/home/user/workspace/VR-Poker-hb/kit/notes/whole_game_join_tools/b7773
W=/dev/shm/b7879
L=$W/sitting2.log
D1=$N/b7879_hostcheck_ignore_row.diff
D2=$N/b7912_tools_hostignore_test.diff
D1SHA=5b92e4bfd7eeefd7e79459ec84278e85373062649bdbfd8f91d98363c64c5b82
D2SHA=71ea739b34eb95a621198cf81872feb142295dbbca02fe62f10ea765b9eeb295
BEFORE=9020625a4f7aac135d436e7c72ab66714317e4dd7497cf600c94062710c0c90d
AFTER=23e8f532575d833ccac35583b5ecc1a86cecf2eb7cc07c85e372abce98724334
TESTSHA=b35fb102d11fd1fc894c2580224caf50cd8e35b17da80714d7da3e3b27208075
HEADSHA=07307998cb2eca1b0b812caa47e09c7a6c1c002a
NEW=tests/tools.hostignore.test.ts
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
mem_mb() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
sha() { sha256sum "$1" | cut -c1-64; }
all() { find dist -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-64; }
cnt() { pgrep -c "$1"; }
vit() { pgrep -fc 'vitest run'; }
gate() { [ "$(mem_mb)" -ge 3000 ] && [ "$(free_mb)" -ge 1640 ] && [ "$(vit)" = 0 ] && [ "$(cnt chrome)" = 0 ]; }
sample() { ( while :; do m=$(mem_mb); r=$(free_mb); echo "$m $r"; [ "$r" -lt 1600 ] && { echo STOP > $W/sitting2.stop; pkill -f 'vitest run'; pkill -f 'tsc --noEmit'; }; sleep 0.5; done ) > "$1" 2>/dev/null & S=$!; }
least() { sort -n -k"$2" "$1" | head -1 | cut -d' ' -f"$2"; }
wrote() { find /home /tmp /root /var/tmp -type f -newer "$1" ! -newer "$2" 2>/dev/null | sort > "$3"; }
cd $T || exit 9
[ -e $L ] && { echo "a log is there already: this sitting was made; no second"; exit 7; }
echo "BEGIN $(now) root $(free_mb) MB mem $(mem_mb) MB head $(git rev-parse HEAD) status $(git status --short | wc -l) tool $(sha tools/hostcheck.mjs) diffs $(sha $D1 | cut -c1-8) $(sha $D2 | cut -c1-8) dist files $(find dist -type f | wc -l) dist all $(all) tmp files $(find $W/tmp -type f | wc -l) chrome $(cnt chrome) vitest $(vit)" > $L
# My own gates: the tree clean and at the hash, the files the ones named, the new test not there.
[ "$(git rev-parse HEAD)" = $HEADSHA ] && [ "$(git status --short | wc -l)" = 0 ] && [ "$(sha tools/hostcheck.mjs)" = $BEFORE ] && [ "$(sha $W/hostcheck.before.mjs)" = $BEFORE ] && [ "$(sha $D1)" = $D1SHA ] && [ "$(sha $D2)" = $D2SHA ] && [ ! -e $NEW ] || { echo "MY GATE FELL $(now): nothing applied, nothing started" >> $L; exit 6; }
# (ii) the check of both, then both applied, uncommitted.
git apply --check $D1 $D2 >> $L 2>&1 || { echo "APPLY CHECK FELL $(now): nothing applied, nothing started" >> $L; exit 5; }
git apply $D1 $D2 >> $L 2>&1
echo "PUT IN $(now) apply exit $? tool $(sha tools/hostcheck.mjs) new test $(sha $NEW) $(wc -c < $NEW) bytes status $(git status --short | tr '\n' ' ' | cut -c1-80)" >> $L
mkdir -p $W/tmp
if [ "$(sha tools/hostcheck.mjs)" = $AFTER ] && [ "$(sha $NEW)" = $TESTSHA ]; then
  # (iii) start one: the type check, once, bound 30 s. noEmit is true in tsconfig.json and no incremental: it writes no file in the tree.
  touch $W/mark2.0
  if gate; then
    echo "START ONE $(now) root $(free_mb) MB mem $(mem_mb) MB" >> $L
    sample $W/sitting2.mem.1
    s=$(date +%s.%N)
    timeout -k 3 30 npx tsc --noEmit > $W/sitting2.tsc.log 2>&1
    x=$?
    e=$(date +%s.%N)
    kill $S 2>/dev/null
    echo "ONE exit $x secs $(echo "$e - $s" | bc | cut -c1-6) ended $(now) least mem $(least $W/sitting2.mem.1 1) MB lowest root $(least $W/sitting2.mem.1 2) MB of $(wc -l < $W/sitting2.mem.1) samples; log lines $(wc -l < $W/sitting2.tsc.log)" >> $L
  else
    echo "START ONE NOT MADE $(now): gate fell: root $(free_mb) MB mem $(mem_mb) MB chrome $(cnt chrome) vitest $(vit)" >> $L
  fi
  touch $W/mark2.1
  # (iv) start two, whatever the end of start one: the 3 files, once, bound 45 s, cut at the bound.
  if gate && [ ! -e $W/sitting2.stop ]; then
    echo "START TWO $(now) root $(free_mb) MB mem $(mem_mb) MB" >> $L
    sample $W/sitting2.mem.2
    s=$(date +%s.%N)
    TMPDIR=$W/tmp timeout -k 3 45 npx vitest run --project unit tests/tools.hostignore.test.ts tests/tools.files.test.ts tests/tools.hostcredits.test.ts --reporter=default --reporter=json --outputFile=$W/tests_second.json > $W/tests_second.log 2>&1
    x=$?
    e=$(date +%s.%N)
    kill $S 2>/dev/null
    echo "TWO exit $x secs $(echo "$e - $s" | bc | cut -c1-6) ended $(now) least mem $(least $W/sitting2.mem.2 1) MB lowest root $(least $W/sitting2.mem.2 2) MB of $(wc -l < $W/sitting2.mem.2) samples; chrome after $(cnt chrome) vitest after $(vit)" >> $L
  else
    echo "START TWO NOT MADE $(now): gate fell: root $(free_mb) MB mem $(mem_mb) MB chrome $(cnt chrome) vitest $(vit) stop $(ls $W/sitting2.stop 2>/dev/null)" >> $L
  fi
  touch $W/mark2.2
else
  echo "NOT THE NAMED FILES after the apply: nothing started" >> $L
  touch $W/mark2.0 $W/mark2.1 $W/mark2.2
fi
# (v) put back at once, whatever the ends.
cp $W/hostcheck.before.mjs tools/hostcheck.mjs
rm -f $NEW
[ "$(vit)" = 0 ] || { pkill -f 'vitest run'; sleep 2; echo "a test run left by the cut stopped; now $(vit)" >> $L; }
[ "$(cnt chrome)" = 0 ] || { pkill chrome; sleep 2; echo "chrome left by the run stopped; chrome now $(cnt chrome)" >> $L; }
touch $W/mark2.3
echo "PUT BACK $(now) tool $(sha tools/hostcheck.mjs) new test there $(ls $NEW 2>/dev/null | wc -l) status lines $(git status --short | wc -l) head $(git rev-parse HEAD) dist files $(find dist -type f | wc -l) dist all $(all) tmp files $(find $W/tmp -type f | wc -l) chrome $(cnt chrome) vitest $(vit) root $(free_mb) MB mem $(mem_mb) MB" >> $L
# What was written outside /dev/shm, by anything on this machine, in each span (files newer than the span's first mark and not newer than its last).
wrote $W/mark2.0 $W/mark2.1 $W/sitting2.wrote.1
wrote $W/mark2.1 $W/mark2.2 $W/sitting2.wrote.2
wrote $W/mark2.2 $W/mark2.3 $W/sitting2.wrote.3
echo "WROTE outside /dev/shm (under /home /tmp /root /var/tmp): in start one $(wc -l < $W/sitting2.wrote.1) files; in start two $(wc -l < $W/sitting2.wrote.2) files; in the putting back $(wc -l < $W/sitting2.wrote.3) files" >> $L
echo "END $(now)" >> $L
