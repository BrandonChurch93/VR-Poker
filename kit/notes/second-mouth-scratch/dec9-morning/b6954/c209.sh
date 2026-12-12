#!/bin/bash
# c209.sh <print limit>  -- B6954 (4): what the one draw (label c208c, the copy 561730da) read, by my own list. By file,
# READ ONLY: my three draw logs and, for the px set alone, the two films c183 always read (base and trial, read only).
# No draw, no npx, no browser. It deletes nothing. It meets nothing.
#  A. c183.py as pushed for B6881, to the letter, with ONE word changed: its tenth word, the trial draw's log, is here
#     the COPY's log. So where c183's print says "trial" for a Lum of the page, that is THE COPY's draw; the 412 px are
#     the same px as ever (picked by the trial film's own steps). Its control on the base's 7 px must give 53.6 and 26.2.
#  B, C, D. c209.py: the rows' marks side by side, the lines that name the film against the base's and the trial's,
#     and whether the log speaks of far dots.
L=${1:?print limit}; S0=$(date +%s); D=/tmp/l99; O=$D/c209.full.txt; cd $D
{
echo "c209: what the draw c208c read. Logs: base page_c165b.film.log, trial page_c165t.film.log, copy page_c208c.film.log ($(wc -l < page_c208c.film.log) lines)."
echo "A. c183.py (sha256 $(sha256sum c183.py | cut -c1-12)) with the copy's log as its tenth word. IN THESE LINES \"trial\" MEANS THE COPY'S DRAW."
timeout 120 python3 c183.py /tmp/s113/base.film.glb page_c124.film.log page_c115.film.log page_c114.film.log page_c112.film.log 400 /tmp/l11/s6650.film.glb page_c140.film.log page_c165b.film.log page_c208c.film.log > c209.c183.out 2>&1; echo "   c183 rc $?, $(wc -l < c209.c183.out) lines; its line 1: $(sed -n '1p' c209.c183.out | cut -c1-60)"
for n in 4 5 6 9 12; do sed -n "${n}p" c209.c183.out | cut -c1-360 | fold -w 185 | sed '1s/^/   /; 2,$s/^/      /'; done
echo "   last night, the same lines with the TRIAL's log (c183.out): 412 px: $(sed -n '6p' c183.out | sed 's/^.*mean Lum as it stands: //' | cut -c1-110)"
echo "                                                           other head px: $(sed -n '9p' c183.out | sed 's/^.*mean Lum as it stands: //' | cut -c1-110)"
timeout 60 python3 c209.py page_c165b.film.log page_c165t.film.log page_c208c.film.log 2>&1
G=page_c208c.film.log
echo "E. THE COPY'S LOG, its end (vitest's own lines): $(grep -E '^ *(Test Files|Tests|Duration) ' $G | tr -s ' ' | cut -c1-90 | tr '\n' '|')"
echo "   lines with FAIL: $(grep -c ' FAIL ' $G); with AssertionError: $(grep -c 'AssertionError' $G); with 'timed out': $(grep -c 'timed out' $G)"
echo "   the two rows of the hold with a mark, their lines' ends:"
grep -n -E '(✓|×) .*the hold.* [0-9]+ ?ms$' $G | sed -E 's/^([0-9]+):.*(film, the hold: .{0,95}).* ([0-9]+) ?ms$/      line \1: \2 ... \3 ms/' | cut -c1-190
echo "   the lines that say why a row of the hold has a cross (AssertionError or Error lines after the last row with a mark, the first 5):"
a=$(grep -n -E '(✓|×) .* [0-9]+ ?ms$' $G | tail -1 | cut -d: -f1)
awk -v a="$a" 'NR>a' $G | grep -n -E 'the hold' | head -3 | cut -c1-190 | sed 's/^/      /'
awk -v a="$a" 'NR>a' $G | grep -E 'AssertionError|^ *Error|Timeout|timed out' | sort | uniq -c | sort -rn | head -6 | cut -c1-190 | sed 's/^/      /'
echo "   lines of the log with 'hold' printed by the test (stdout lines with [mouthpage] or 'Donnie film, the hold'): $(grep -cE '^\[mouthpage\].*hold|^Donnie film.*hold' $G)"
grep -E '^\[mouthpage\].*hold|^Donnie film.*hold' $G | cut -c1-380 | fold -w 190 | head -8 | sed 's/^/      /'
echo "Read only. No line changed. Nothing started of the game's. Nothing deleted. It meets nothing. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
