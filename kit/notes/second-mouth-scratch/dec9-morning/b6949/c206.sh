#!/bin/bash
# c206.sh <print limit>  -- B6949, the paper on the draw: READ ONLY, npm's own logs in /home/user/.npm/_logs, each by its
# name's clock (UTC and MT), its size, the line that says what was started (title or argv), its line with "exit", and
# its count of lines. So the paper can say how many npx starts one draw made last night, of what, and when against the
# rows. It also prints the two draws' own "before" lines from my chain's prints, for the clocks. It starts nothing.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c206.full.txt; D=/tmp/l99; NP=/home/user/.npm/_logs
{
echo "NPM'S LOGS: $(LC_ALL=C ls $NP | wc -l) files. Each: name's clock UTC, the same in MT, bytes, lines, what it started, its exit line."
for f in $(LC_ALL=C ls $NP); do
 u=$(echo "$f" | sed -n 's/^\([0-9-]*\)T\([0-9]*\)_\([0-9]*\)_\([0-9]*\)_.*$/\1 \2:\3:\4/p')
 mt=$(TZ=America/Boise date -d "$u UTC" '+%b %-d %-I:%M:%S %p' 2>/dev/null)
 ti=$(grep -m1 -E ' (verbose|silly|info) title ' $NP/$f | sed 's/^.* title //' | cut -c1-70)
 [ -n "$ti" ] || ti=$(grep -m1 -E ' argv ' $NP/$f | sed 's/^.* argv //' | cut -c1-70)
 ex=$(grep -E ' exit [0-9]+' $NP/$f | tail -1 | sed 's/^[0-9]* //' | cut -c1-40)
 echo "   $u = $mt MT; $(stat -c %s $NP/$f) B; $(wc -l < $NP/$f) lines; started: ${ti:-NO SUCH LINE}; ${ex:-no exit line}"
done
echo "   lines with 'cache' in the newest log: $(grep -c -i 'cache' $NP/$(LC_ALL=C ls $NP | tail -1)); lines with 'logs-max': $(grep -c 'logs-max' $NP/$(LC_ALL=C ls $NP | tail -1)): $(grep -m1 'logs-max' $NP/$(LC_ALL=C ls $NP | tail -1) | cut -c1-110)"
echo "THE TWO DRAWS' OWN CLOCKS, from my chain's prints:"
for lab in c165b c165t; do echo "   $lab: $(grep -m1 '^before' $D/$lab.prog | cut -c1-120)"; echo "   $lab: $(grep -m1 '^page film' $D/$lab.prog | cut -c1-150)"; done
echo "Read only. Nothing started. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
