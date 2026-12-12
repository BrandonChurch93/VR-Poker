#!/bin/bash
# c207.sh <print limit>  -- B6949, the paper on the draw, third read: READ ONLY, my laid test as kept (c165lay, sha256
# ff1c142afa0f). Who calls readHold (the read that starts the second "npx vite", line 1002), in which row or block, with
# what name and what timeouts; and which rows a start with -t "film" takes after the 14 marks. It starts nothing.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c207.full.txt; D=/tmp/l99
T=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
{
echo "MY LAID TEST AS KEPT (sha256 $(sha256sum $T | cut -c1-12), $(wc -l < $T) lines)"
echo "lines that call readHold( or name it: $(grep -c 'readHold' $T): $(grep -n 'readHold' $T | cut -d: -f1 | tr '\n' ' ')"
for c in $(grep -n 'readHold(' $T | grep -v 'async function' | cut -d: -f1); do
 echo "THE CALL AT LINE $c: $(sed -n "${c}p" $T | sed 's/^ *//' | cut -c1-170)"
 b=$(awk -v c="$c" 'NR<=c && /^ *(it|test|describe|beforeAll|beforeEach)(\.[a-zA-Z]+)*\(/{n=NR} END{print n}' $T)
 echo "   the nearest row or block line above it, line $b: $(sed -n "${b}p" $T | sed 's/^ *//' | cut -c1-175)"
 echo "   between line $b and line $c: lines with 'timeout' or a number of 5 or 6 digits with an underscore: $(awk -v a="$b" -v c="$c" 'NR>=a && NR<=c' $T | grep -cE 'timeout|[0-9]{2,3}_000')"
done
echo "THE BLOCKS (describe lines) and their rows:"
grep -n -E '^ *describe(\.[a-zA-Z]+)*\(' $T | sed 's/^\([0-9]*\): */\1: /' | cut -c1-170 | sed 's/^/   /'
echo "ROWS (it lines) after line 1000: $(awk 'NR>1000' $T | grep -cE '^ *(it|test)(\.[a-zA-Z]+)*\(')"
awk 'NR>1000 && /^ *(it|test)(\.[a-zA-Z]+)*\(/{print NR ": " $0}' $T | sed 's/: *\(it\|test\)/: \1/' | cut -c1-175 | head -8 | sed 's/^/   /'
echo "   of all rows: lines whose name carries the word film: $(grep -E '^ *(it|test)(\.[a-zA-Z]+)*\(' $T | grep -c 'film'); carries \${tier}: $(grep -E '^ *(it|test)(\.[a-zA-Z]+)*\(' $T | grep -c 'tier}'); rows in all: $(grep -cE '^ *(it|test)(\.[a-zA-Z]+)*\(' $T)"
echo "IN readHold (from its line $(grep -n 'async function readHold' $T | cut -d: -f1)): its waits:"
a=$(grep -n 'async function readHold' $T | cut -d: -f1)
awk -v a="$a" 'NR>=a && NR<=a+170' $T | grep -n -oE '(waitForFunction|waitForTimeout|goto|launch|setTimeout)\([^)]{0,60}|timeout: [0-9_]+' | awk -v a="$a" -F: '{print "   line " ($1+a-1) ": " substr($0, index($0,":")+1)}' | cut -c1-150 | head -14
echo "Read only. No line changed. Nothing started. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
