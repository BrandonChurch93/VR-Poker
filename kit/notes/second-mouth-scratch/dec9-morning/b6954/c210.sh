#!/bin/bash
# c210.sh <print limit>  -- B6954 (4), second read of what the one draw (c208c, the copy) read: runs c210.py on my three
# draw logs (base c165b, trial c165t, copy c208c). READ ONLY. No draw, no npx. Nothing deleted. It meets nothing.
L=${1:?print limit}; S0=$(date +%s); D=/tmp/l99; O=$D/c210.full.txt; cd $D
{
echo "c210: the copy's draw c208c, why its rows have a cross, and its lines that name the film against the base's and the trial's."
timeout 60 python3 c210.py page_c165b.film.log page_c165t.film.log page_c208c.film.log 2>&1
echo "Read only. No line changed. Nothing started of the game's. Nothing deleted. It meets nothing. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
