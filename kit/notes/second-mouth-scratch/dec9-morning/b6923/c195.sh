#!/bin/bash
# c195.sh <print limit>  -- B6923 (2): by file alone, READ ONLY, NO BROWSER STARTED, nothing run of the library's.
# Whether the browser library's own list for this browser carries the flag --disable-dev-shm-usage
# (the flag that keeps the browser off the shared-memory disk /dev/shm).
# Reads: the library's files under /tmp/wt26/node_modules/playwright-core (the run tree /tmp/wtJ links to that folder)
# and my own laid test /tmp/wtJ/tests/world.donnie.mouthpage.test.ts (how it launches the browser). No line changed.
# Prints: c195.full.txt (all, with the lines around each place), the first <limit> lines to stdout.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c195.full.txt; X=/tmp/l99/c195.ctx.txt
PW=/tmp/wt26/node_modules/playwright-core; B=$PW/lib/coreBundle.js; T=/tmp/wtJ/tests/world.donnie.mouthpage.test.ts
FLAG='disable-dev-shm-usage'
decl() { awk -v n="$2" 'NR>n{exit} /^(var|const|let|function|async function|class) /{l=NR; t=$0} END{print l ": " substr(t,1,150)}' "$1"; }
meth() { awk -v n="$2" 'NR>n{exit} /^(  )?(static )?(async )?(function )?[A-Za-z_$][A-Za-z_$0-9]*\(.*\) \{$/ || /^(var|const|let|function|async function|class) /{l=NR; t=$0} END{print l ": " substr(t,1,150)}' "$1"; }
ctx() { awk -v a="$2" -v b="$3" 'NR>=a && NR<=b {print NR ": " substr($0,1,170)} NR>b{exit}' "$1"; }   # file, from, to
: > $X
{
[ -f $B ] || echo "STOPPED: the file wanting is $B"
echo "THE LIBRARY: playwright-core $(grep -m1 '"version"' $PW/package.json | tr -d ' ,"' | cut -d: -f2) at $PW; the run tree's link: $(readlink -f /tmp/wtJ/node_modules)"
echo "   coreBundle.js: $(wc -l < $B) lines, sha256 $(sha256sum $B | cut -c1-8). Files under lib/server/chromium: $(ls $PW/lib/server/chromium 2>/dev/null | wc -l). Files of lib with the flag: $(grep -rl -- "$FLAG" $PW/lib 2>/dev/null | wc -l)"
grep -rl -- "$FLAG" $PW/lib 2>/dev/null | head -4 | sed 's/^/      /'
echo "THE FLAG IN coreBundle.js: on $(grep -c -- "$FLAG" $B) line(s):"
for n in $(grep -n -- "$FLAG" $B | cut -d: -f1 | head -4); do
  d=$(decl $B $n); dl=${d%%:*}; name=$(echo "$d" | sed -E 's/^[0-9]+: (var|const|let|function|async function|class) ([A-Za-z_$0-9]+).*/\2/')
  echo "   line $n: $(sed -n "${n}p" $B | cut -c1-120)"
  echo "   the declaration it stands in begins at line $d"
  echo "   lines of that list from its start to the flag: $(( n - dl )); an 'if' or '?' between them: $(ctx $B $dl $n | grep -cE '\bif \(|\? ')"
  ctx $B $dl $n | grep -E '\bif \(|\? ' | head -5 | cut -c1-180 | sed 's/^/      COND /'
  { echo "== the list, lines $dl to $(( n + 12 ))"; ctx $B $dl $(( n + 12 )); } >> $X
  echo "   THE NAME: $name. Lines of coreBundle.js that name it: $(grep -cE "(^|[^A-Za-z_\$0-9])$name([^A-Za-z_\$0-9]|\$)" $B)"
  for u in $(grep -nE "(^|[^A-Za-z_\$0-9])$name([^A-Za-z_\$0-9]|\$)" $B | cut -d: -f1 | head -10); do
    echo "      line $u: $(sed -n "${u}p" $B | sed 's/^ *//' | cut -c1-110)"
    echo "         stands in: $(meth $B $u)"
    { echo "== a use of $name, lines $(( u - 12 )) to $(( u + 10 ))"; ctx $B $(( u - 12 )) $(( u + 10 )); } >> $X
  done
done
echo "HOW THE LIBRARY TAKES THE CALLER'S OWN ARGS: lines of coreBundle.js with ignoreDefaultArgs: $(grep -c 'ignoreDefaultArgs' $B); with ignoreAllDefaultArgs: $(grep -c 'ignoreAllDefaultArgs' $B)"
for u in $(grep -n 'ignoreAllDefaultArgs\|ignoreDefaultArgs' $B | cut -d: -f1 | head -8); do echo "      line $u: $(sed -n "${u}p" $B | sed 's/^ *//' | cut -c1-140)"; echo "         stands in: $(meth $B $u)"; done
echo "THE OTHER FILE WITH THE FLAG, lib/server/electron/loader.js (the Electron loader, not the browser's launch):"
for n in $(grep -n -- "$FLAG" $PW/lib/server/electron/loader.js 2>/dev/null | cut -d: -f1 | head -2); do ctx $PW/lib/server/electron/loader.js $(( n - 2 )) $(( n + 1 )) | sed 's/^/      /'; done
echo "MY LAID TEST (sha256 $(sha256sum $T | cut -c1-12), $(wc -l < $T) lines): how it launches"
echo "   lines with ignoreDefaultArgs or ignoreAllDefaultArgs: $(grep -c 'ignoreDefaultArgs\|ignoreAllDefaultArgs' $T); with channel: $(grep -c 'channel' $T); with executablePath: $(grep -c 'executablePath' $T); with disable-dev-shm: $(grep -c 'dev-shm' $T)"
grep -nE "from ['\"]playwright|require\(['\"]playwright|\.launch\(|launchPersistent|headless" $T | head -10 | cut -c1-185 | sed 's/^/      /'
for n in $(grep -n '\.launch(' $T | cut -d: -f1 | head -3); do { echo "== my test, lines $n to $(( n + 8 ))"; ctx $T $n $(( n + 8 )); } >> $X; done
echo "THE SHARED-MEMORY DISK NOW: $(df -m /dev/shm | awk 'NR==2{print $2 " MB, " $3 " MB used, " $4 " MB free"}'); files on it: $(ls -A /dev/shm 2>/dev/null | wc -l)"
echo "No browser started. Nothing of the library's run. No line changed. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
echo "THE LINES AROUND EACH PLACE (c195.ctx.txt, $(wc -l < $X) lines) follow in c195.full.txt:"
cat $X
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
