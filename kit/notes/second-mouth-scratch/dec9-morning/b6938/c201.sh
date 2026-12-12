#!/bin/bash
# c201.sh <print limit>  -- B6938 (1): by file alone, READ ONLY. No draw, no browser, nothing started of the game's.
# A. In my own two logs of last night's draws (page_c165b.film.log = the base's film, page_c165t.film.log = the trial's):
#    which line shows that the page was served the film named to the chain. It looks for the film's sha256 (the first 8
#    of it stand in the watcher's 'before' line, the whole is reckoned here from the film file as it stands), for the
#    film's file name, and for the words the test may print (served, trial, DONNIE_MOUTHPAGE, head).
# B. What the lines after the last row's line say, and the log's first line.
# C. In my own laid test as kept (c165lay, sha256 ff1c142afa0f): the lines that take the film's path from the environment
#    and what they do with it, and where the read's "head" word is made and where it is printed.
# No line changed. Nothing deleted. Prints: c201.full.txt, the first <limit> lines to stdout.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c201.full.txt; D=/tmp/l99
T=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
near() { grep -noE ".{0,70}$2.{0,90}" "$1" | head -"$3" | cut -c1-190 | sed 's/^/         /'; }   # file, pattern, how many
{
for pair in "c165b /tmp/s113/base.film.glb" "c165t /tmp/l11/s6650.film.glb"; do set -- $pair; lab=$1; F=$2; G=$D/page_$lab.film.log; P=$D/$lab.prog
  [ -s $G ] || { echo "THE FILE WANTING: $G"; continue; }
  p8=$(grep -m1 '^before ' $P | sed -nE 's/.*film ([0-9a-f]+),.*/\1/p'); full=$(sha256sum $F 2>/dev/null | cut -d' ' -f1); bn=$(basename $F)
  echo "A. LOG page_$lab.film.log ($(wc -l < $G) lines, $(wc -c < $G) bytes). The film named to the chain, by the watcher's print: $p8. The file I take it to be: $F, sha256 ${full:0:12} ($( [ "${full:0:8}" = "$p8" ] && echo 'the same first 8' || echo 'NOT the same first 8' ))"
  echo "   line 1 of the log: $(head -n 1 $G | cut -c1-175)"
  for pat in "${full:0:12}" "$p8" "$bn" "DONNIE_MOUTHPAGE" "served" "trial" "head [0-9a-f]{6}" "sha256"; do c=$(grep -cE "$pat" $G); echo "   lines with '$pat': $c$( [ "$c" -gt 0 ] && echo ", the first at line $(grep -nE "$pat" $G | head -1 | cut -d: -f1), the last at line $(grep -nE "$pat" $G | tail -1 | cut -d: -f1)")"; [ "$c" -gt 0 ] && near $G "$pat" 2; done
  lr=$(awk '/(✓|×) .* [0-9]+ ?ms$/{l=NR} END{print l}' $G); n=$(wc -l < $G)
  echo "B. the last row's line is line $lr of $n. THE LINES AFTER IT ($(( n - lr ))):"
  awk -v a="$lr" 'NR>a{print "      " NR ": " substr($0,1,60) " [...] " substr($0, length($0)-110)}' $G | head -6
  echo "   of all lines: rows with a mark $(grep -cE '(✓|×) .* [0-9]+ ?ms$' $G); skipped rows (down arrow) $(grep -cE '^ *↓ ' $G), of them with 'rough:' $(grep -E '^ *↓ ' $G | grep -c 'rough:'), with 'the hold' $(grep -E '^ *↓ ' $G | grep -c 'the hold'); lines with Error or error: $(grep -ciE 'error' $G); with 'Test Files' or Duration: $(grep -cE 'Test Files|Duration' $G)"
done
echo "C. MY LAID TEST AS KEPT (sha256 $(sha256sum $T | cut -c1-12)): the film's path from the environment"
for n in $(grep -n 'DONNIE_MOUTHPAGE_FILM' $T | cut -d: -f1 | head -1); do awk -v a="$n" 'NR>=a && NR<=a+9{print "      " NR ": " substr($0,1,185)}' $T | sed -E 's/: +/: /'; done
a=$(grep -n '^async function readTier(' $T | cut -d: -f1 | head -1); e=$(awk -v a="$a" 'NR>a && /^}$/{print NR; exit}' $T)
echo "   in readTier (lines $a to $e): lines with 'head' as a word: $(sed -n "${a},${e}p" $T | grep -cw 'head'); with route( or fulfill(: $(sed -n "${a},${e}p" $T | grep -cE 'route\(|fulfill\('); with sha256 or createHash: $(sed -n "${a},${e}p" $T | grep -cE 'sha256|createHash'); with console.: $(sed -n "${a},${e}p" $T | grep -c 'console\.')"
awk -v a="$a" -v e="$e" 'NR>=a && NR<=e && (/route\(|fulfill\(|createHash|console\.|return \{/ || /[^A-Za-z]head[:,] /){print "      " NR ": " substr($0,1,180)}' $T | sed -E 's/: +/: /' | head -14
echo "   in the whole test: lines with console.: $(grep -c 'console\.' $T); lines of a row that name head: $(grep -cE '\.head\b|\bhead\}' $T)"
grep -nE 'console\.|\.head\b' $T | head -8 | sed -E 's/^([0-9]+): */\1: /' | cut -c1-185 | sed 's/^/      /'
echo "Read only. No line changed. Nothing started of the game's. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
