#!/bin/bash
# c198.sh <print limit>  -- B6934 (2), for the paper on parting the draw: by file alone, READ ONLY. No draw, no browser.
# A. The form of my own laid test as kept (/tmp/l99/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts): its rows
#    (describe / it / test lines), their timeouts, what it reads from the environment, where the browser is launched and
#    by which function, and who calls that function. So the paper can say whether the page's read can be had in parts.
# B. Last night's two draw logs (page_c165b.film.log, page_c165t.film.log, my own): each row's line with its ms.
# No line changed. Nothing run of the game's. Nothing deleted. Prints: c198.full.txt, the first <limit> lines to stdout.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c198.full.txt; D=/tmp/l99
T=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
fn() { awk -v n="$2" 'NR>n{exit} /^(export )?(async )?function [A-Za-z_$0-9]+/ || /^(export )?(const|let) [A-Za-z_$0-9]+ = (async )?(\(|function)/ || /^ *(describe|it|test)(\.[a-z]+)*\(/{l=NR; t=$0} END{sub(/^ +/,"",t); print l ": " substr(t,1,140)}' "$1"; }
{
[ -f $T ] || echo "STOPPED: the file wanting is $T"
echo "A. MY LAID TEST AS KEPT: sha256 $(sha256sum $T | cut -c1-12), $(wc -l < $T) lines"
echo "   its describe / it / test lines: $(grep -cE '^ *(describe|it|test)(\.[a-z]+)*\(' $T); of them with film in the line: $(grep -E '^ *(describe|it|test)(\.[a-z]+)*\(' $T | grep -c 'film')"
grep -nE '^ *(describe|it|test)(\.[a-z]+)*\(' $T | sed -E 's/^([0-9]+): */\1: /' | cut -c1-175 | sed 's/^/      /' | head -34
echo "   lines that end a row with a timeout figure (}, 480_000); and the like): $(grep -cE '^ *\}, *[0-9_]+ *\);' $T)"
grep -nE '^ *\}, *[0-9_]+ *\);' $T | sed -E 's/^([0-9]+): */\1: /' | cut -c1-80 | sed 's/^/      /' | head -20
echo "   lines with process.env: $(grep -c 'process\.env' $T)"
grep -n 'process\.env' $T | sed -E 's/^([0-9]+): */\1: /' | cut -c1-185 | sed 's/^/      /' | head -10
echo "   lines with beforeAll, afterAll, beforeEach: $(grep -cE 'beforeAll|afterAll|beforeEach' $T)"
grep -nE 'beforeAll|afterAll|beforeEach' $T | sed -E 's/^([0-9]+): */\1: /' | cut -c1-170 | sed 's/^/      /' | head -6
echo "   THE BROWSER'S LAUNCH: lines with .launch( : $(grep -c '\.launch(' $T)"
for n in $(grep -n '\.launch(' $T | cut -d: -f1 | head -3); do f=$(fn $T $n); name=$(echo "$f" | sed -E 's/^[0-9]+: (export )?(async )?(function |const |let )?([A-Za-z_$0-9]+).*/\4/')
  echo "      line $n stands in: $f"
  echo "         lines that call $name( : $(grep -cE "(^|[^A-Za-z_\$0-9])$name\(" $T)"
  for u in $(grep -nE "(^|[^A-Za-z_\$0-9])$name\(" $T | cut -d: -f1 | head -6); do echo "            line $u: $(sed -n "${u}p" $T | sed 's/^ *//' | cut -c1-120)   [in $(fn $T $u | cut -c1-90)]"; done
  echo "         lines of $name from its start that close a browser or a page: $(awk -v a="${f%%:*}" 'NR>=a && /browser\.close\(|page\.close\(/{print NR; c++} c>=3{exit}' $T | tr '\n' ' ')"
done
echo "   lines that keep one read for many rows (a kept promise or a kept result: '??=', 'let .*Promise', 'cached', 'memo'): $(grep -cE '\?\?=|^(let|var) .*Promise|cached|memo' $T)"
grep -nE '\?\?=|^(let|var) .*Promise|cached|memo' $T | sed -E 's/^([0-9]+): */\1: /' | cut -c1-175 | sed 's/^/      /' | head -8
echo "B. LAST NIGHT'S TWO LOGS (my own)"
for lab in c165b c165t; do G=$D/page_$lab.film.log; [ -s $G ] || { echo "   the file wanting is $G"; continue; }
  echo "   page_$lab.film.log: $(wc -l < $G) lines; lines of a row with its ms: $(grep -cE '(✓|×|↓) .* [0-9]+ ?ms$' $G); with 'timed out': $(grep -c 'timed out' $G); with Duration: $(grep -c 'Duration' $G); with 'Test Files': $(grep -c 'Test Files' $G)"
  grep -nE '(✓|×|↓) .* [0-9]+ ?ms$' $G | sed -E 's/\|browser[^|]*\| ?//; s/tests\/world\.donnie\.mouthpage\.test\.ts > //' | cut -c1-185 | sed 's/^/      /' | head -16
  grep -nE 'Duration|Test Files|^ *Tests ' $G | cut -c1-170 | sed 's/^/      /' | head -4
  echo "      the log's last line: $(tail -n 1 $G | cut -c1-150)"
done
echo "Read only. No line changed. Nothing run of the game's. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
