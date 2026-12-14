#!/bin/sh
# B7899 (7): ONE start of the amended hostcheck over the held folder of Dec 12. No retry, whatever its end.
# Run once, from this file, after the push of this file. Logs and the record go to /dev/shm/b7879 (memory).
T=/home/user/workspace/VR-Poker
W=/dev/shm/b7879
L=$W/one_start.log
BEFORE=9020625a4f7aac135d436e7c72ab66714317e4dd7497cf600c94062710c0c90d
AFTER=23e8f532575d833ccac35583b5ecc1a86cecf2eb7cc07c85e372abce98724334
now() { TZ=America/Boise date '+%-I:%M:%S %p MT'; }
free_mb() { df -m / | tail -1 | awk '{print $4}'; }
mem_mb() { awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo; }
sha() { sha256sum "$1" | cut -c1-64; }
all() { find dist -type f -print0 | sort -z | xargs -0 sha256sum | sha256sum | cut -c1-64; }
cnt() { pgrep -c "$1"; }
vit() { pgrep -fc 'vitest run'; }
cd $T || exit 9
[ -e $L ] && { echo "a log is there already: the one start was made; no second" ; exit 7; }
echo "BEGIN $(now) root $(free_mb) MB mem $(mem_mb) MB head $(git rev-parse HEAD) status $(git status --short | wc -l) tool $(sha tools/hostcheck.mjs) copy $(sha $W/hostcheck.changed.mjs) dist files $(find dist -type f | wc -l) dist all $(all) old record $(sha out/work/hostcheck/hostcheck.json) vitest $(vit) chrome $(cnt chrome)" >> $L
# The gates of B7899 (7), and my own: the tree clean, the two files the ones named.
[ "$(mem_mb)" -ge 3000 ] && [ "$(free_mb)" -ge 1600 ] && [ "$(vit)" = 0 ] && [ "$(cnt chrome)" = 0 ] && [ "$(git status --short | wc -l)" = 0 ] && [ "$(sha tools/hostcheck.mjs)" = $BEFORE ] && [ "$(sha $W/hostcheck.changed.mjs)" = $AFTER ] && [ "$(sha $W/hostcheck.before.mjs)" = $BEFORE ] || { echo "GATE NOT MET, no start $(now)" >> $L; exit 8; }
mkdir -p $W/tmp
cp $W/hostcheck.changed.mjs tools/hostcheck.mjs
echo "PUT IN $(now) tool $(sha tools/hostcheck.mjs) status $(git status --short | tr '\n' ' ' | cut -c1-60)" >> $L
( while :; do mem_mb; sleep 0.5; done ) > $W/mem.samples 2>/dev/null &
S=$!
s=$(date +%s.%N)
TMPDIR=$W/tmp timeout -k 3 27 node tools/hostcheck.mjs --skip-build --strict --record $W/hostcheck.changed.json > $W/hostcheck.changed.log 2>&1
x=$?
e=$(date +%s.%N)
kill $S 2>/dev/null
# Put back at once, whatever the end.
cp $W/hostcheck.before.mjs tools/hostcheck.mjs
echo "RUN exit $x secs $(echo "$e - $s" | bc | cut -c1-6) ended $(now) least mem $(sort -n $W/mem.samples | head -1) MB of $(wc -l < $W/mem.samples) samples chrome after $(cnt chrome)" >> $L
[ "$(cnt chrome)" = 0 ] || { pkill chrome; sleep 2; echo "chrome left by the run stopped; chrome now $(cnt chrome)" >> $L; }
echo "PUT BACK $(now) tool $(sha tools/hostcheck.mjs) status lines $(git status --short | wc -l) head $(git rev-parse HEAD) dist files $(find dist -type f | wc -l) dist all $(all) old record $(sha out/work/hostcheck/hostcheck.json) root $(free_mb) MB mem $(mem_mb) MB tmp left $(find $W/tmp -mindepth 1 | wc -l) vitest $(vit) chrome $(cnt chrome)" >> $L
echo "END $(now)" >> $L
