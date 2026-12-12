#!/bin/bash
# c199.sh <print limit>  -- B6934 (2), for the paper on parting the draw: by file alone, READ ONLY. No draw, no browser.
# A. When last night's two logs were last written (the file's own time, date -r), against the 'before' line and the wall's
#    line of the watcher's prints: how many seconds of each draw came after the last row's line. And each row's ms.
# B. The steps of readTier in my own laid test as kept (c165lay; lines 316 to the line before readHold's start): how many
#    stills it takes (screenshot), how many times it opens a page or goes to an address, and its 'await' lines at the
#    function's own depth, so the paper can say where one read could be cut and where it could not.
# No line changed. Nothing run of the game's. Nothing deleted. Prints: c199.full.txt, the first <limit> lines to stdout.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c199.full.txt; D=/tmp/l99
T=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
ck() { TZ=America/Boise date -r "$1" '+%-I:%M:%S %p'; }; secs() { date -d "$1" +%s 2>/dev/null; }
{
echo "A. THE SECONDS OF LAST NIGHT'S TWO DRAWS. READ = stands in a print or is the file's own time; RECKONED = made here."
for lab in c165b c165t; do G=$D/page_$lab.film.log; P=$D/$lab.prog; [ -s $G ] && [ -s $P ] || { echo "   a file of $lab is wanting"; continue; }
  bt=$(grep -m1 '^before ' $P | grep -oE '[0-9]+:[0-9]+:[0-9]+ [AP]M' | head -1); wt=$(grep -oE 'PAST THE WALL BOUND of 800 s at [0-9:]+ [AP]M' $P | head -1 | grep -oE '[0-9]+:[0-9]+:[0-9]+ [AP]M'); lt=$(ck $G)
  et=$(grep -m1 '^the watcher:' $P | grep -oE 'wall [0-9]+ s [0-9:]+ [AP]M' | grep -oE '[0-9]+:[0-9]+:[0-9]+ [AP]M')
  ms=$(grep -E '(✓|×|↓) .* [0-9]+ ?ms$' $G | sed -E 's/.* ([0-9]+) ?ms$/\1/' | tr '\n' ' '); sum=0; for m in $ms; do sum=$((sum + m)); done
  echo "   $lab: READ: 'before' line $bt; the log last written $lt (the file's time); the wall's line $wt; the chain's last line $et"
  echo "      READ: the rows' ms as the log has them, in its order: $ms"
  echo "      READ: rows with a mark: $(echo $ms | wc -w); rows skipped (a down arrow): $(grep -cE '↓ ' $G); lines 'Test timed out in 480000ms': $(grep -c 'Test timed out in 480000ms' $G); vitest's own end lines (Duration, Test Files): $(grep -cE 'Duration|Test Files' $G)"
  s0=$(secs "$bt"); s1=$(secs "$lt"); s2=$(secs "$wt"); s3=$(secs "$et")
  echo "      RECKONED: the rows' ms sum to $(( sum / 1000 )) s. The log's last write stands $(( s1 - s0 )) s after 'before', so the first row began about $(( s1 - s0 - sum / 1000 )) s after 'before'."
  echo "      RECKONED: from the log's last write to the wall's line: $(( s2 - s1 )) s with no line written; from the wall's line to the chain's end: $(( s3 - s2 )) s."
  echo "      the log's lines after the last row's line: $(awk '/(✓|×) .* [0-9]+ ?ms$/{l=NR} END{print NR - l}' $G)"
done
echo "B. readTier IN MY LAID TEST AS KEPT (sha256 $(sha256sum $T | cut -c1-12))"
a=$(grep -n '^async function readTier(' $T | cut -d: -f1 | head -1); b=$(grep -n '^async function readHold(' $T | cut -d: -f1 | head -1)
e=$(awk -v a="$a" 'NR>a && /^}$/{print NR; exit}' $T)
echo "   readTier runs from line $a to line $e ($(( e - a + 1 )) lines); readHold begins at line $b"
R() { sed -n "${a},${e}p" $T; }
echo "   in it: lines with .launch( $(R | grep -c '\.launch('); newPage( $(R | grep -c 'newPage('); .goto( $(R | grep -c '\.goto('); .reload( $(R | grep -c '\.reload('); screenshot( $(R | grep -c 'screenshot('); .evaluate( $(R | grep -c '\.evaluate('); waitForFunction( $(R | grep -c 'waitForFunction('); browser.close( $(R | grep -c 'browser\.close(')"
echo "   lines with 'for (' : $(R | grep -cE '^ *for \('); with 'timeout' : $(R | grep -c 'timeout'); with writeFileSync or a file written: $(R | grep -cE 'writeFileSync|writeFile\(')"
echo "   its 'await' and 'for' lines at the function's own depth (two spaces), in order: $(R | grep -cE '^  (const [^=]+= )?await |^  await |^  for \(|^  return ')"
awk -v a="$a" -v e="$e" 'NR>=a && NR<=e && (/^  (const [^=]+= |let [^=]+= )?await / || /^  for \(/ || /^  return / || /^  try \{/ || /^  \} finally \{/){print "      " NR ": " substr($0,3,150)}' $T | head -44
echo "   lines of it with timeout:"; awk -v a="$a" -v e="$e" 'NR>=a && NR<=e && /timeout/{print "      " NR ": " substr($0,1,160)}' $T | sed -E 's/: +/: /' | head -8
echo "Read only. No line changed. Nothing run of the game's. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
