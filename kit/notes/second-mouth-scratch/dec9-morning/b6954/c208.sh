#!/bin/bash
# c208.sh <print limit>  -- B6954 (1): THE ONE DRAW, once, on the lead's word, label c208c, on the copy
# /tmp/t6881/s6650.noSmileLeft.film.glb (sha256 561730da). One chain, nothing beside it.
#  BEFORE: it checks, and starts nothing if one fails: no process of the draw's kind open; the label unused; my kept
#   test ff1c142afa0f; the film 561730da; /tmp/lay not standing; the run tree at 4afd7ee6 with 0 status lines; my
#   chain's line 24 carrying npm_config_logs_max=1000 and differing from the copy before in that 1 line alone; npm's
#   logs the same names as pushed in b6954.npmlogs.before.txt; memory 1,640 MB or over, disk 3,250 MB or over.
#  THE LAY: makes /tmp/lay/tests and copies my kept test in (1 file).
#  THE DRAW: bash /tmp/l99/c165_chain.sh c208c <the film> lay. Its gates, stops, wall and cap are the chain's own.
#  AFTER, however it ends: moves /tmp/lay whole to /tmp/l99/c208lay/laid.after (a move, no delete); lists npm's logs
#   again and says which names are gone and new; the run tree's HEAD and status; processes left; the watcher's lowest
#   memory, lowest disk and highest /dev/shm; the rows' marks and ms beside last night's two draws.
# It deletes nothing itself. The chain's under-tool takes out of the run tree only what it laid and brought.
L=${1:?print limit}; D=/tmp/l99; N=c208c; GF=/tmp/t6881/s6650.noSmileLeft.film.glb; O=$D/c208.full.txt; NP=/home/user/.npm/_logs
K=$D/c165lay/laid.after/tests/world.donnie.mouthpage.test.ts; LG=$D/page_$N.film.log
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
PL(){ pgrep -f 'npx-cli|node_modules/.bin/vitest|node_modules/.bin/vite|wt26/node_modules/vitest|ms-playwright/chromium|vite --port|c165_chain|/tmp/don/' | wc -l; }
ROWS(){ grep -E '(✓|×) .* [0-9]+ ?ms$' "$1" | sed -E 's/^ *(✓|×).* ([0-9]+) ?ms$/\1\2/' | tr '\n' ' '; }
{
echo "c208, the one draw of B6954, label $N. BEFORE at $(CK): memory $(free -m | awk 'NR==2{print $7}') MB free; /tmp $(df -m /tmp | awk 'NR==2{print $4}') MB free; root $(df -m / | awk 'NR==2{print $4}') MB free; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $3}') MB in use"
F=""
[ "$(PL)" -eq 0 ] || F="$F; $(PL) processes of the draw's kind open"
[ -z "$(ls $D/$N.* $D/page_$N.* 2>/dev/null)" ] || F="$F; the label $N has files already"
[ "$(sha256sum $K | cut -c1-12)" = ff1c142afa0f ] || F="$F; my kept test is not ff1c142afa0f"
[ "$(sha256sum $GF | cut -c1-8)" = 561730da ] || F="$F; the film is not 561730da"
[ ! -e /tmp/lay ] || F="$F; /tmp/lay stands already"
[ "$(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8)" = 4afd7ee6 ] || F="$F; the run tree is not at 4afd7ee6"
[ "$(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l)" -eq 0 ] || F="$F; the run tree has status lines"
[ "$(sed -n '24p' $D/c165_chain.sh | grep -c 'ENVV="npm_config_logs_max=1000 DONNIE_MOUTHPAGE_FILM=\$GF" bash /tmp/don/cap.sh')" -eq 1 ] || F="$F; line 24 of my chain does not carry the name"
[ "$(diff $D/c165_chain.before_b6954.sh $D/c165_chain.sh | grep -c '^>')" -eq 1 ] || F="$F; my chain differs from the copy before in more or fewer than 1 line"
LC_ALL=C ls $NP > $D/$N.npmlogs.start.txt; cmp -s $D/$N.npmlogs.start.txt $D/b6954.npmlogs.before.txt || F="$F; npm's logs are not the names pushed"
[ "$(free -m | awk 'NR==2{print $7}')" -ge 1640 ] || F="$F; memory under 1,640 MB"
[ "$(df -m /tmp | awk 'NR==2{print $4}')" -ge 3250 ] || F="$F; disk under 3,250 MB"
echo "   the checks: process 0, label unused, kept test ff1c142afa0f, film 561730da, no lay standing, run tree 4afd7ee6 with 0 status lines, line 24, 1 line differs, npm's $(wc -l < $D/$N.npmlogs.start.txt) logs as pushed, the two start gates: $([ -z "$F" ] && echo 'ALL STAND' || echo "FAILED$F")"
if [ -n "$F" ]; then echo "NOT STARTED. Nothing laid. Nothing deleted."; RCX=3
else
 mkdir -p /tmp/lay/tests && cp -p $K /tmp/lay/tests/
 echo "THE LAY at $(CK): /tmp/lay holds $(find /tmp/lay -type f | wc -l) file, sha256 $(sha256sum /tmp/lay/tests/world.donnie.mouthpage.test.ts | cut -c1-12)"
 echo "THE CHAIN STARTS at $(CK): bash $D/c165_chain.sh $N $GF lay"
 T0=$(date +%s); bash $D/c165_chain.sh $N $GF lay > $D/$N.chain.out 2>&1; CRC=$?
 echo "THE CHAIN ENDED at $(CK): rc $CRC, $(( $(date +%s) - T0 )) s"
 if [ -e /tmp/lay ] && [ ! -e $D/c208lay/laid.after ]; then mkdir -p $D/c208lay && mv /tmp/lay $D/c208lay/laid.after; fi
 echo "THE LAY AFTER: /tmp/lay $([ -e /tmp/lay ] && echo STANDS || echo 'does not stand'); moved to c208lay/laid.after: $(find $D/c208lay/laid.after -type f 2>/dev/null | wc -l) file, sha256 $(sha256sum $D/c208lay/laid.after/tests/world.donnie.mouthpage.test.ts 2>/dev/null | cut -c1-12)"
 LC_ALL=C ls $NP > $D/$N.npmlogs.after.txt
 echo "NPM'S LOGS: $(wc -l < $D/b6954.npmlogs.before.txt) names before, $(wc -l < $D/$N.npmlogs.after.txt) after. NAMES GONE: $(LC_ALL=C comm -23 $D/b6954.npmlogs.before.txt $D/$N.npmlogs.after.txt | wc -l) $(LC_ALL=C comm -23 $D/b6954.npmlogs.before.txt $D/$N.npmlogs.after.txt | tr '\n' ' ')"
 echo "   new $(LC_ALL=C comm -13 $D/b6954.npmlogs.before.txt $D/$N.npmlogs.after.txt | wc -l): $(for f in $(LC_ALL=C comm -13 $D/b6954.npmlogs.before.txt $D/$N.npmlogs.after.txt); do echo "$(echo $f | cut -c12-19) $(grep -m1 -E ' title ' $NP/$f | sed 's/^.* title npm exec //' | cut -c1-34), logs-max $(grep -m1 -o 'logs-max:[0-9]*' $NP/$f | cut -d: -f2);"; done | tr '\n' ' ')"
 echo "THE RUN TREE: HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8); status lines $(GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l); my test in its tests: $([ -e /tmp/wtJ/tests/world.donnie.mouthpage.test.ts ] && echo STANDS || echo 'not there'); pipeline/mouth there: $([ -e /tmp/wtJ/pipeline/mouth ] && echo yes || echo no)"
 echo "PROCESSES LEFT of the draw's kind: $(PL)"
 echo "THE CHAIN'S OWN PRINT ($N.prog):"; cut -c1-190 $D/$N.prog | sed 's/^/   /'
 echo "THE WATCHER: lowest free disk $(cat $D/$N.lowest 2>/dev/null); lowest free memory $(cat $D/$N.lowmem 2>/dev/null); highest use of /dev/shm $(cat $D/$N.shmhigh 2>/dev/null); reads $(cat $D/$N.reads 2>/dev/null); ended by: $(cat $D/$N.floor $D/$N.memfloor $D/$N.wall 2>/dev/null | tr '\n' ' ')"
 if [ -s $LG ]; then
  echo "THE DRAW'S LOG: $(wc -l < $LG) lines, $(stat -c %s $LG) bytes; last written $(TZ=America/Boise date -r $LG '+%-I:%M:%S %p') (the file's own time); line 1: $(sed -n '1p' $LG | cut -c1-120)"
  echo "   rows with a mark: $(grep -cE '(✓|×) .* [0-9]+ ?ms$' $LG); skipped rows: $(grep -cE '^ *↓ ' $LG); lines with 'the trial head $GF': $(grep -c "the trial head $GF" $LG), the first at line $(grep -n "the trial head $GF" $LG | head -1 | cut -d: -f1); lines with Test Files or Duration: $(grep -cE 'Test Files|Duration' $LG); lines with 'the hold' and a mark: $(grep -E '(✓|×) ' $LG | grep -c 'the hold')"
  echo "   marks and ms by row, this draw (the copy): $(ROWS $LG)"
  echo "   marks and ms by row, last night's base:    $(ROWS $D/page_c165b.film.log)"
  echo "   marks and ms by row, last night's trial:   $(ROWS $D/page_c165t.film.log)"
  echo "   the last 2 lines: $(tail -n 2 $LG | cut -c1-80 | tr '\n' '|')"
 else echo "THE DRAW'S LOG: NOT THERE or empty"; fi
 echo "AFTER at $(CK): memory $(free -m | awk 'NR==2{print $7}') MB free; /tmp $(df -m /tmp | awk 'NR==2{print $4}') MB free; root $(df -m / | awk 'NR==2{print $4}') MB free; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $3}') MB in use"
 echo "It is a read and calls nothing MET. The film's two rows of the hold: NOT READ by name unless a line above shows them."
 RCX=0
fi
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
