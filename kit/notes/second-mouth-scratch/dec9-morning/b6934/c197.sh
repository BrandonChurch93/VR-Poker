#!/bin/bash
# c197.sh <print limit>  -- B6934 (1): by file alone, READ ONLY. The lowest free memory and free disk of last night's two
# draws (labels c165b = the base's film, c165t = the trial's film), from my watcher's own prints under /tmp/l99:
# <label>.prog, .before, .lowest, .lowmem, .reads, .wall, .done, .rc. Each figure is marked READ (it stands so in a print
# of the watcher's; the file is named) or RECKONED (I make it here from read figures; the sum is shown).
# Nothing run of the game's. No file changed but this tool's own prints c197.full.txt. Nothing deleted.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c197.full.txt; D=/tmp/l99
secs() { date -d "$1" +%s 2>/dev/null; }   # a clock print of one evening to seconds
{
echo "MARKS: READ = the figure stands so in the watcher's print named; RECKONED = made here from read figures, sum shown."
for lab in c165b c165t; do P=$D/$lab.prog
  [ -s $P ] || { echo "$lab: THE FILE WANTING is $P"; continue; }
  echo "DRAW $lab ($(wc -l < $P) lines in $lab.prog; the files of that label: $(ls $D/$lab.* 2>/dev/null | wc -l))"
  b=$(grep -m1 '^before ' $P); w=$(grep -m1 '^the watcher:' $P); c=$(grep -m1 'CAP ended' $P)
  bm=$(echo "$b" | sed -nE 's/.* memory ([0-9]+) disk ([0-9]+).*/\1/p'); bd=$(echo "$b" | sed -nE 's/.* memory ([0-9]+) disk ([0-9]+).*/\2/p'); bt=$(echo "$b" | grep -oE '[0-9]+:[0-9]+:[0-9]+ [AP]M' | head -1)
  ld=$(echo "$w" | sed -nE 's/.*lowest free disk ([0-9]+) MB at ([0-9:]+ [AP]M).*/\1/p'); ldt=$(echo "$w" | sed -nE 's/.*lowest free disk ([0-9]+) MB at ([0-9:]+ [AP]M).*/\2/p')
  lm=$(echo "$w" | sed -nE 's/.*lowest free memory ([0-9]+) MB at ([0-9:]+ [AP]M).*/\1/p'); lmt=$(echo "$w" | sed -nE 's/.*lowest free memory ([0-9]+) MB at ([0-9:]+ [AP]M).*/\2/p')
  nr=$(echo "$w" | sed -nE 's/.*, ([0-9]+) reads.*/\1/p'); wl=$(echo "$w" | sed -nE 's/.* wall ([0-9]+) s.*/\1/p')
  am=$(echo "$w" | sed -nE 's/.* memory ([0-9]+) disk ([0-9]+)$/\1/p'); ad=$(echo "$w" | sed -nE 's/.* memory ([0-9]+) disk ([0-9]+)$/\2/p')
  ce=$(echo "$c" | sed -nE 's/.*CAP ended after ([0-9]+) s.*/\1/p'); film=$(echo "$b" | sed -nE 's/.*film ([0-9a-f]+),.*/\1/p')
  echo "   READ ($lab.prog line 1): before the draw, at $bt: free memory $bm MB, free disk $bd MB; film $film"
  echo "   READ ($lab.prog, the watcher's line): lowest free disk $ld MB at $ldt; lowest free memory $lm MB at $lmt; $nr reads; wall $wl s"
  echo "   READ ($lab.prog, the watcher's line): after the draw: free memory $am MB, free disk $ad MB. READ (the cap's line): ended after $ce s"
  echo "   $(echo "$c" | grep -o 'PAST THE WALL BOUND of [0-9]* s at [0-9:]* [AP]M' || echo 'no line PAST THE WALL BOUND')  (READ, the cap's line)"
  if [ -n "$bm" ] && [ -n "$lm" ] && [ -n "$bd" ] && [ -n "$ld" ]; then
    echo "   RECKONED: the fall of free disk $bd - $ld = $(( bd - ld )) MB; the fall of free memory $bm - $lm = $(( bm - lm )) MB"
    echo "   RECKONED: the disk stood $(( ld - 3050 )) MB over my stop gate of 3,050 and $(( ld - 3000 )) MB over the floor of 3,000 at its lowest; before the draw it stood $(( bd - 3250 )) MB over the start gate of 3,250"
    echo "   RECKONED: after the draw the disk stood $(( bd - ad )) MB under its figure before; memory $(( am - bm )) MB over its figure before"
    s0=$(secs "$bt"); s1=$(secs "$ldt"); s2=$(secs "$lmt")
    [ -n "$s0" ] && [ -n "$s1" ] && [ -n "$s2" ] && echo "   RECKONED from the clock prints: the disk stood lowest $(( s1 - s0 )) s after the 'before' line; memory $(( s2 - s0 )) s after it"
    [ -n "$nr" ] && [ -n "$wl" ] && echo "   RECKONED: $nr reads in $wl s is one read each $(awk -v a=$wl -v b=$nr 'BEGIN{printf "%.2f", a/b}') s, so a lower figure between two reads is not shown"
  else echo "   NOT PARSED: a figure is wanting in $lab.prog; its lines are in c197.full.txt below"; fi
  for x in before lowest lowmem reads wall done rc; do f=$D/$lab.$x; [ -e $f ] && echo "   the watcher's file $lab.$x ($(wc -c < $f) bytes): $(head -c 150 $f | tr '\n' '|')"; done
done
NR=$(df -m / | awk 'NR==2{print $4}'); NM=$(free -m | awk 'NR==2{print $7}')
echo "NOW: READ by this tool: free disk on root $NR MB (df -m), free memory $NM MB (free -m)"
for lab in c165b c165t; do P=$D/$lab.prog; [ -s $P ] || continue
  b=$(grep -m1 '^before ' $P); w=$(grep -m1 '^the watcher:' $P)
  bm=$(echo "$b" | sed -nE 's/.* memory ([0-9]+) disk ([0-9]+).*/\1/p'); bd=$(echo "$b" | sed -nE 's/.* memory ([0-9]+) disk ([0-9]+).*/\2/p')
  ld=$(echo "$w" | sed -nE 's/.*lowest free disk ([0-9]+) MB.*/\1/p'); lm=$(echo "$w" | sed -nE 's/.*lowest free memory ([0-9]+) MB.*/\1/p')
  [ -n "$bd" ] && [ -n "$ld" ] && echo "   RECKONED for a draw now, by $lab's falls: disk lowest $NR - $(( bd - ld )) = $(( NR - (bd - ld) )) MB; memory lowest $NM - $(( bm - lm )) = $(( NM - (bm - lm) )) MB"
done
echo "MY PAPER OF MAIL 535 SAID: memory lowest about 4,250 MB; root falling about 146 MB from 3,616 MB to about 3,470 MB; 820 s."
echo "Read only. Nothing run of the game's. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
echo "THE LINES OF THE TWO .prog FILES AS THEY STAND:"
for lab in c165b c165t; do [ -s $D/$lab.prog ] && sed "s/^/   $lab.prog: /" $D/$lab.prog | cut -c1-230; done
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
