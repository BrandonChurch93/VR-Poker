#!/bin/bash
# c202.sh <print limit>  -- B6938 (1), second start: c201's print cut line 342 of my kept laid test at 180 letters, before
# the part that says WHAT the page is served. By file alone, READ ONLY. No draw, no browser, nothing started of the game's.
# It prints lines 339 to 343 of my own laid test as kept (c165lay, sha256 ff1c142afa0f) whole, folded at 170 letters, and
# for each of last night's two logs the line numbers of row 1's line, of the first line that names the film, and of row
# 2's line, so the mail can say where in the draw the film's name first stands. No line changed. Nothing deleted.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c202.full.txt; D=/tmp/l99
T=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts
{
echo "MY LAID TEST AS KEPT (sha256 $(sha256sum $T | cut -c1-12)), lines 339 to 343, whole:"
for n in 339 340 341 342 343; do sed -n "${n}p" $T | sed 's/^ *//' | fold -w 170 | sed "1s/^/   $n: /; 2,\$s/^/        /"; done
echo "   line 777 (where the row's word for the head is made): $(sed -n '777p' $T | sed 's/^ *//' | cut -c1-170)"
for lab in c165b c165t; do G=$D/page_$lab.film.log; [ -s $G ] || { echo "THE FILE WANTING: $G"; continue; }
  r1=$(grep -nE '(✓|×) .* [0-9]+ ?ms$' $G | sed -n '1p' | cut -d: -f1); r2=$(grep -nE '(✓|×) .* [0-9]+ ?ms$' $G | sed -n '2p' | cut -d: -f1); f1=$(grep -n 'the trial head ' $G | head -1 | cut -d: -f1)
  echo "LOG page_$lab.film.log: row 1's line is line $r1; the first line that names the film is line $f1; row 2's line is line $r2; lines that name the film: $(grep -c 'the trial head ' $G); lines before row 1's line that are not skipped rows or the tree's line: $(awk -v a="$r1" 'NR>1 && NR<a && !/^ *↓ /' $G | wc -l)"
  echo "   lines $(( r1 + 1 )) to $(( f1 - 1 )), between row 1's line and the film's name, their first 110 letters:"
  awk -v a="$r1" -v b="$f1" 'NR>a && NR<b{print "      " NR ": " substr($0,1,110)}' $G | head -8
  echo "      ($(( f1 - r1 - 1 > 8 ? f1 - r1 - 9 : 0 )) more of these lines not shown here; all in the log)"
done
echo "Read only. No line changed. Nothing started of the game's. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
