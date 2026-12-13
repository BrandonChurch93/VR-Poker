#!/bin/bash
# c282.sh <print limit> <label> <film> <the film's sha256, 8 letters> <file of npm's log names as they must stand> <control or none> -- B7286 (5): ONE start of the scratch check (b7261/world.donnie.mouthpage.test.ts, baac098d2c43; right 37, left 36) on the film named, the hold's film rows alone, in my run tree at bcbbbe7c. It is c213.sh changed by c282.sed: the test laid is the scratch check; the chain is c282_chain.sh (my chain with the wall at 300 s and the film's rows). The lines below this one are c213's own words.
#  -- B6965 (1) (2): ONE DRAW OF ROAD H, the hold's two film rows alone, on the lead's word. One chain, nothing beside it.
#  It is c208.sh of B6954 with the label and the film as words, and the hold's lines read at the end.
#  BEFORE: it checks, and starts nothing if one fails: no process of the draw's kind open; the label unused; my kept
#   test ff1c142afa0f; the film's sha; /tmp/lay not standing; the run tree at 4afd7ee6 with 0 status lines; my chain's
#   line 24 carrying npm_config_logs_max=1000 and -t "film, the hold", and differing from the copy before B6965 in that
#   1 line alone; the wall of 800 s standing in line 21; npm's logs the names of the file given; memory 1,640 MB or
#   over, disk 3,250 MB or over.
#  THE LAY: makes /tmp/lay/tests and copies my kept test in (1 file).
#  THE DRAW: bash /tmp/l99/c165_chain.sh <label> <film> lay. Its gates, stops, wall and cap are the chain's own.
#  AFTER, however it ends: moves /tmp/lay whole to /tmp/l99/<label>lay/laid.after (a move, no delete); lists npm's logs
#   again and says which names are gone and new; the run tree's HEAD and status; processes left; the watcher's lowest
#   memory, lowest disk and highest /dev/shm; the rows' marks and ms; the hold's lines; the control if one is given.
# It deletes nothing itself. The chain's under-tool takes out of the run tree only what it laid and brought.
L=${1:?print limit}; N=${2:?label}; GF=${3:?film}; SH=${4:?sha8}; NB=${5:?names file}; CT=${6:?control or none}
D=/tmp/l99; O=$D/c282.$N.full.txt; NP=/home/user/.npm/_logs
K=$D/b7261/world.donnie.mouthpage.test.ts; LG=$D/page_$N.film.log
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
PL(){ pgrep -f 'npx-cli|node_modules/.bin/vitest|node_modules/.bin/vite|wt26/node_modules/vitest|ms-playwright/chromium|vite --port|c165_chain|c282_chain|/tmp/don/' | wc -l; }
ROWS(){ grep -E '(✓|×) .* [0-9]+ ?ms$' "$1" | sed -E 's/^ *(✓|×).* ([0-9]+) ?ms$/\1\2/' | tr '\n' ' '; }
{
echo "c282, the one start of B7286 (5), the scratch check laid, the hold's film rows alone, label $N, film $SH. BEFORE at $(CK): memory $(free -m | awk 'NR==2{print $7}') MB free; /tmp $(df -m /tmp | awk 'NR==2{print $4}') MB free; root $(df -m / | awk 'NR==2{print $4}') MB free; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $3}') MB in use"
F=""
[ "$(PL)" -eq 0 ] || F="$F; $(PL) processes of the draw's kind open"
[ -z "$(ls $D/$N.* $D/page_$N.* 2>/dev/null)" ] || F="$F; the label $N has files already"
[ ! -e $D/${N}lay ] || F="$F; ${N}lay stands already"
[ "$(sha256sum $K | cut -c1-12)" = baac098d2c43 ] || F="$F; the scratch check is not baac098d2c43"
[ "$(sha256sum $GF | cut -c1-8)" = "$SH" ] || F="$F; the film is not $SH"
[ ! -e /tmp/lay ] || F="$F; /tmp/lay stands already"
[ "$(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8)" = 4afd7ee6 ] || F="$F; the run tree is not at 4afd7ee6"
[ "$(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l)" -eq 0 ] || F="$F; the run tree has status lines"
[ "$(sed -n '24p' $D/c282_chain.sh | grep -cF 'ENVV="npm_config_logs_max=1000 DONNIE_MOUTHPAGE_FILM=$GF" bash /tmp/don/cap.sh $C $D/page_$N.film.log tests/world.donnie.mouthpage -t "film, the hold"')" -eq 1 ] || F="$F; line 24 of c282_chain.sh does not carry the film's rows"
[ "$(diff $D/c165_chain.sh $D/c282_chain.sh | grep -c '^>')" -eq 4 ] || F="$F; c282_chain.sh differs from my chain in more or fewer than 4 lines"
[ "$(sed -n '21p' $D/c282_chain.sh | grep -cF 'T0 )) -gt 300 ]')" -eq 1 ] || F="$F; the wall of 300 s does not stand in line 21"
LC_ALL=C ls $NP > $D/$N.npmlogs.start.txt; cmp -s $D/$N.npmlogs.start.txt $NB || F="$F; npm's logs are not the names of $NB"
[ "$(free -m | awk 'NR==2{print $7}')" -ge 1640 ] || F="$F; memory under 1,640 MB"
[ "$(df -m /tmp | awk 'NR==2{print $4}')" -ge 3250 ] || F="$F; disk under 3,250 MB"
echo "   the checks: process 0, label unused, the scratch check baac098d2c43, film $SH, no lay standing, run tree 4afd7ee6 with 0 status lines, line 24, 4 lines differ from my chain, the wall 300, npm's $(wc -l < $D/$N.npmlogs.start.txt) logs as named, the two start gates: $([ -z "$F" ] && echo 'ALL STAND' || echo "FAILED$F")"
if [ -n "$F" ]; then echo "NOT STARTED. Nothing laid. Nothing deleted."
else
 mkdir -p /tmp/lay/tests && cp -p $K /tmp/lay/tests/
 echo "THE LAY at $(CK): /tmp/lay holds $(find /tmp/lay -type f | wc -l) file, sha256 $(sha256sum /tmp/lay/tests/world.donnie.mouthpage.test.ts | cut -c1-12)"
 echo "THE CHAIN STARTS at $(CK): bash $D/c282_chain.sh $N $GF lay"
 T0=$(date +%s); bash $D/c282_chain.sh $N $GF lay > $D/$N.chain.out 2>&1; CRC=$?
 echo "THE CHAIN ENDED at $(CK): rc $CRC, $(( $(date +%s) - T0 )) s"
 if [ -e /tmp/lay ] && [ ! -e $D/${N}lay/laid.after ]; then mkdir -p $D/${N}lay && mv /tmp/lay $D/${N}lay/laid.after; fi
 echo "THE LAY AFTER: /tmp/lay $([ -e /tmp/lay ] && echo STANDS || echo 'does not stand'); moved to ${N}lay/laid.after: $(find $D/${N}lay/laid.after -type f 2>/dev/null | wc -l) file, sha256 $(sha256sum $D/${N}lay/laid.after/tests/world.donnie.mouthpage.test.ts 2>/dev/null | cut -c1-12)"
 LC_ALL=C ls $NP > $D/$N.npmlogs.after.txt
 echo "NPM'S LOGS: $(wc -l < $D/$N.npmlogs.start.txt) names before, $(wc -l < $D/$N.npmlogs.after.txt) after. NAMES GONE: $(LC_ALL=C comm -23 $D/$N.npmlogs.start.txt $D/$N.npmlogs.after.txt | wc -l) $(LC_ALL=C comm -23 $D/$N.npmlogs.start.txt $D/$N.npmlogs.after.txt | tr '\n' ' ')"
 echo "   new $(LC_ALL=C comm -13 $D/$N.npmlogs.start.txt $D/$N.npmlogs.after.txt | wc -l): $(for f in $(LC_ALL=C comm -13 $D/$N.npmlogs.start.txt $D/$N.npmlogs.after.txt); do echo "$(echo $f | cut -c12-19) $(grep -m1 -E ' title ' $NP/$f | sed 's/^.* title npm exec //' | cut -c1-34), logs-max $(grep -m1 -o 'logs-max:[0-9]*' $NP/$f | cut -d: -f2);"; done | tr '\n' ' ')"
 echo "THE RUN TREE: HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8); status lines $(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l); my test in its tests: $([ -e /tmp/wtJ/tests/world.donnie.mouthpage.test.ts ] && echo STANDS || echo 'not there'); pipeline/mouth there: $([ -e /tmp/wtJ/pipeline/mouth ] && echo yes || echo no)"
 echo "PROCESSES LEFT of the draw's kind: $(PL)"
 echo "THE CHAIN'S OWN PRINT ($N.prog):"; cut -c1-190 $D/$N.prog | sed 's/^/   /'
 echo "THE WATCHER: lowest free disk $(cat $D/$N.lowest 2>/dev/null); lowest free memory $(cat $D/$N.lowmem 2>/dev/null); highest use of /dev/shm $(cat $D/$N.shmhigh 2>/dev/null); reads $(cat $D/$N.reads 2>/dev/null); ended by: $(cat $D/$N.floor $D/$N.memfloor $D/$N.wall 2>/dev/null | tr '\n' ' ')"
 if [ -s $LG ]; then
  echo "THE DRAW'S LOG: $(wc -l < $LG) lines, $(stat -c %s $LG) bytes; last written $(TZ=America/Boise date -r $LG '+%-I:%M:%S %p') (the file's own time); line 1: $(sed -n '1p' $LG | cut -c1-120)"
  echo "   rows with a mark: $(grep -cE '(✓|×) .* [0-9]+ ?ms$' $LG); skipped rows: $(grep -cE '^ *↓ ' $LG); lines with 'the trial head $GF': $(grep -c "the trial head $GF" $LG); vitest's own end: $(grep -E 'Test Files|Tests |Duration' $LG | tr -s ' ' | cut -c1-70 | tr '\n' '|')"
  echo "   marks and ms by row, this draw: $(ROWS $LG)"
  echo "   the rows by name:"; grep -E '(✓|×) .* [0-9]+ ?ms$' $LG | sed -E 's/^.* > ([a-z]+, the hold: .{60}).* ([0-9]+) ?ms$/      \1 ... \2 ms/' | cut -c1-190
  echo "   THE HOLD'S LINES, the film's path written HEAD:"
  grep -E '^\s*\[mouthhold\]' $LG | sed -E 's#the trial head /[^ ]*\.glb#HEAD#' | fold -s -w 180 | sed 's/^/      /'
  echo "   the reason lines of the log (AssertionError or Error):"; grep -E '^\s*(AssertionError|Error):' $LG | cut -c1-185 | sed 's/^ */      /' | head -4
  A=$(grep -E '^\s*\[mouthhold\]' $LG | grep -F "the picture's right" | grep -oE "dark px of the mouth's piece [0-9]+" | grep -oE '[0-9]+$' | head -1)
  B=$(grep -E '^\s*\[mouthhold\]' $LG | grep -F "the picture's left" | grep -oE "dark px of the mouth's piece [0-9]+" | grep -oE '[0-9]+$' | head -1)
  P=$(grep -E '^\s*\[mouthhold\]' $LG | grep -F "the line above" | grep -oE 'with a line, [0-9]+ px' | grep -oE '[0-9]+' | head -1)
  echo "   THE HOLD'S COUNTS: dark px of the mouth's piece at the picture's right ${A:-NO LINE}, at its left ${B:-NO LINE}; px of the line above the tooth tops ${P:-NO LINE}"
  if [ "$CT" != none ]; then echo "   THE CONTROL (must give $CT again): $([ "${A:-x} ${B:-x} ${P:-x}" = "$CT" ] && echo HELD || echo 'NOT HELD: stop, no further draw')"; fi
 else echo "THE DRAW'S LOG: NOT THERE or empty"; fi
 echo "AFTER at $(CK): memory $(free -m | awk 'NR==2{print $7}') MB free; /tmp $(df -m /tmp | awk 'NR==2{print $4}') MB free; root $(df -m / | awk 'NR==2{print $4}') MB free; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $3}') MB in use"
 echo "It is a read and calls nothing MET."
fi
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
