#!/bin/bash
# c215.sh <print limit>  -- B6965 (4), by file, no start: runs c215.py (the hold's two rows on the three heads side by
# side, from my own draw logs and prints). READ ONLY. No draw, no npx. Nothing deleted. It meets nothing.
L=${1:?print limit}; S0=$(date +%s); D=/tmp/l99; O=$D/c215.full.txt; cd $D
{
timeout 60 python3 c215.py 2>&1
echo "Read only. No line changed. Nothing started of the game's. Nothing deleted. It meets nothing. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-260; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
