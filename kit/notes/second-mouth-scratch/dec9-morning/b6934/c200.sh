#!/bin/bash
# c200.sh <print limit>  -- B6934 (2), for the paper on the two reads in /tmp/wtJ ("npx vitest --version" and
# "npx vite --version", both ON PAPER, neither run here): by file alone, READ ONLY, what each would start and where it
# would write. This tool starts no npx, no npm, no node, no vitest, no vite, no browser. It reads links, package.json
# files, the names and sizes under /home/user/.npm, and counts lines of npm's own exec library. No line changed.
# Prints: c200.full.txt, the first <limit> lines to stdout.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c200.full.txt; W=/tmp/wtJ; H=/home/user/.npm
ver() { grep -m1 '"version"' "$1" 2>/dev/null | tr -d ' ,"' | cut -d: -f2; }
ck() { TZ=America/Boise date -r "$1" '+%b %-d %-I:%M:%S %p' 2>/dev/null; }
{
echo "THE RUN TREE: $W; its node_modules is $( [ -L $W/node_modules ] && echo "a link to $(readlink -f $W/node_modules)" || echo 'a folder of its own' )"
for b in vitest vite; do p=$W/node_modules/.bin/$b
  if [ -e $p ]; then t=$(readlink -f $p); echo "   .bin/$b: stands; it is $( [ -L $p ] && echo 'a link' || echo 'a file' ) to $t ($(wc -c < $t) bytes); first line: $(head -n 1 $t | cut -c1-60)"
    echo "      the package: $b $(ver $W/node_modules/$b/package.json); lines of that bin file: $(wc -l < $t); with 'version': $(grep -c 'version' $t); with import or require: $(grep -cE 'import|require' $t)"
    grep -nE 'import|require' $t | head -3 | cut -c1-150 | sed 's/^/         /'
  else echo "   .bin/$b: DOES NOT STAND at $p"; fi
done
NX=$(command -v npx); NT=$(readlink -f "$NX"); ND=$(dirname "$(dirname "$NT")")
echo "npx: $NX -> $NT; npm's package there: $(ver $ND/package.json); node: $(command -v node) -> $(readlink -f "$(command -v node)")"
LX=$(find $ND -path '*libnpmexec/lib/index.js' 2>/dev/null | head -1)
echo "   npm's exec library: ${LX:-NOT FOUND}; its lines: $( [ -n "$LX" ] && wc -l < $LX ); with localBin: $( [ -n "$LX" ] && grep -c 'localBin' $LX ); with cacache or 'cache': $( [ -n "$LX" ] && grep -ciE 'cacache|cache' $LX )"
[ -n "$LX" ] && grep -nE 'localBin|binPaths|fileExists' $LX | head -8 | cut -c1-160 | sed 's/^/      /'
echo "WHERE npm WRITES, AS IT STANDS NOW: $H ($(du -sm $H 2>/dev/null | cut -f1) MB)"
for x in $(ls -A $H 2>/dev/null | head -12); do echo "   $x: $(du -sm $H/$x 2>/dev/null | cut -f1) MB, $(find $H/$x -type f 2>/dev/null | wc -l) files, last changed $(ck $H/$x)"; done
echo "   _cacache stands: $( [ -e $H/_cacache ] && echo yes || echo no ). _logs: $(ls $H/_logs 2>/dev/null | wc -l) files; the newest: $(ls -t $H/_logs 2>/dev/null | head -1) ($(ls -t $H/_logs 2>/dev/null | head -1 | while read f; do wc -c < $H/_logs/$f; done) bytes)"
echo "   npmrc files: home $( [ -f /home/user/.npmrc ] && echo "yes, $(wc -l < /home/user/.npmrc) lines, with logs or cache or update-notifier: $(grep -ciE 'logs|cache|update-notifier' /home/user/.npmrc)" || echo no ); the run tree $( [ -f $W/.npmrc ] && echo "yes, with logs or cache or update-notifier: $(grep -ciE 'logs|cache|update-notifier' $W/.npmrc)" || echo no )"
echo "   environment names with npm_config or NPM_CONFIG or NO_UPDATE_NOTIFIER: $(env | grep -ciE '^(npm_config|NO_UPDATE_NOTIFIER)')"
echo "OTHER PLACES A NODE START MAY WRITE: $W/node_modules/.vite stands: $( [ -e $W/node_modules/.vite ] && echo "yes, $(du -sm $W/node_modules/.vite | cut -f1) MB" || echo no ); $W/node_modules/.vitest: $( [ -e $W/node_modules/.vitest ] && echo yes || echo no ); NODE_COMPILE_CACHE set: $( [ -n "$NODE_COMPILE_CACHE" ] && echo yes || echo no )"
echo "NOW: free disk on root $(df -m / | awk 'NR==2{print $4}') MB, free memory $(free -m | awk 'NR==2{print $7}') MB"
echo "No npx, npm, node, vitest, vite or browser started. No line changed. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
