#!/bin/bash
# c306.sh: made from c301.sh by c306_make.sh (B7491 (4)). c306.sh <print limit> <label> <file of npm log names>. The rough tier, then the film tier, on the own heads of the thin tree /tmp/t073, none handed in; wall 338 s. The comment lines below are those of c301.sh.
# c296.sh: made from c277.sh by c296.sed (B7368 (5)). c296.sh <print limit> <label> <file of npm's log names as they must stand> <head handed in> <its sha256, 12 letters>. The film tier read ONCE, the head named in the words alone, handed to the page, its own bytes. The page tool is c229.gen.mjs as pushed, unchanged: the page as it stands, no light switched, no shadow off. Wall 300 s and my stops as before.
# c218.sh <print limit> <label> <file of npm's log names as they must stand>
#  -- B6994 (1): THE ONE START of my own tool that reads the page. No vitest, no test laid, no line of a test changed.
#  The tool is /tmp/l99/c229.gen.mjs (made by c218gen.mjs from my kept test: readHold as it stands, the loop's points
#  and two patches of px added to its answer). It reads the hold on the rough tier, then on the film tier, each on the
#  draw tree's own head file (no head handed in), and writes <label>.rough.json and <label>.film.json to my tool folder.
#  BEFORE: it checks, and starts nothing if one fails: no process of the draw's kind open; the label unused; the made
#   tool's sha as c218gen.sh wrote it; /tmp/lay not standing; the run tree at 4afd7ee6 with 0 status lines; my chain
#   584c93763383 (line 24 as it stands); npm's logs the names of the file given; memory 1,640 MB or over, disk 3,250 MB
#   or over (my paper's start gates).
#  THE READ: in /tmp/wtJ: checkout of bcbbbe7c, node c229.gen.mjs with npm_config_logs_max=1000 and no head named,
#   then the run tree put back at 4afd7ee6 by checkout alone. A watcher reads each second: under 3,050 MB disk or under
#   1,600 MB memory or past the wall of 300 s it ends the read from outside (my paper's stops and wall).
#  AFTER, however it ends: npm's logs listed again, names gone and new; the run tree's HEAD and status; processes left;
#   the watcher's lowest disk, lowest memory and highest /dev/shm; the tool's own lines.
# It deletes nothing and lays nothing in the run tree. It meets nothing.
L=${1:?print limit}; N=${2:?label}; NB=${3:?names file}
D=/tmp/l99; O=$D/c306.$N.full.txt; NP=/home/user/.npm/_logs; G=$D/c306.gen.mjs; LG=$D/page_$N.log; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b
TR=/tmp/l11/s6650.film.glb; CP=/tmp/t6881/s6650.noSmileLeft.film.glb; SC=/tmp/t073/public/assets/men/donnie-head.rough.glb; SH=6d6ee6fb1cdd
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }; MF(){ free -m | awk 'NR==2{print $7}'; }; SH(){ df -m /dev/shm | awk 'NR==2{print $3}'; }
PL(){ pgrep -f 'npx-cli|node_modules/.bin/vitest|node_modules/.bin/vite|wt26/node_modules/vitest|ms-playwright/chromium|vite --port|c165_chain|/tmp/don/|c229.gen.mjs|c301.gen.mjs|c218.gen.mjs|c306.gen.mjs' | wc -l; }
ST(){ GIT_OPTIONAL_LOCKS=0 GIT_NO_LAZY_FETCH=1 timeout 20 git -C /tmp/wtJ status --short | wc -l; }
{
echo "c306 (made from c301.sh by c306_make.sh), THE ONE START of B7491 (4) in the thin tree /tmp/t073 of 07307998 (copies; node_modules a link to /tmp/wt26/node_modules), the own heads of the thin tree and no head handed in (rough $SH), the page as it stands, my tool that reads the page at the hold on the rough tier and then the film tier, no light switched, label $N. BEFORE at $(CK): memory $(MF) MB free; /tmp $(DF) MB free; root $(df -m / | awk 'NR==2{print $4}') MB free; /dev/shm $(SH) MB in use"
F=""
[ "$(PL)" -eq 0 ] || F="$F; $(PL) processes of the draw's kind open"
[ -z "$(ls $D/$N.* $D/page_$N.* 2>/dev/null)" ] || F="$F; the label $N has files already"
[ -s $G ] && [ "$(sha256sum $G | cut -c1-12)" = "$(cat $D/c306.gen.sha 2>/dev/null)" ] || F="$F; the made tool is not as its sha file says"
[ ! -e /tmp/lay ] || F="$F; /tmp/lay stands"
[ "$(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8)" = 4afd7ee6 ] || F="$F; the run tree is not at 4afd7ee6"
[ "$(ST)" -eq 0 ] || F="$F; the run tree has status lines"
[ "$(sha256sum $D/c165_chain.sh | cut -c1-12)" = 584c93763383 ] || F="$F; my chain is not 584c93763383"
[ "$(sha256sum $TR | cut -c1-8)" = 6a754a5a ] || F="$F; the trial is not 6a754a5a"
[ "$(sha256sum $CP | cut -c1-8)" = 561730da ] || F="$F; the copy is not 561730da"
[ -s $SC ] && [ "$(sha256sum $SC | cut -c1-12)" = "$SH" ] || F="$F; the thin tree rough head is not $SH"
[ "$(sha256sum /tmp/t073/public/assets/men/donnie-head.film.glb 2>/dev/null | cut -c1-12)" = db9ba1f1825a ] || F="$F; the thin tree film head is not db9ba1f1825a"
LC_ALL=C ls $NP > $D/$N.npmlogs.start.txt; cmp -s $D/$N.npmlogs.start.txt $NB || F="$F; npm's logs are not the names of $NB"
[ "$(MF)" -ge 1640 ] || F="$F; memory under 1,640 MB"
[ "$(DF)" -ge 3250 ] || F="$F; disk under 3,250 MB"
echo "   the checks: process 0, label unused, the made tool $(cat $D/c306.gen.sha 2>/dev/null), no lay standing, run tree 4afd7ee6 with 0 status lines, my chain 584c93763383, npm's $(wc -l < $D/$N.npmlogs.start.txt) logs as named, the two start gates: ${F:- all hold}"
if [ -n "$F" ]; then echo "NOT STARTED. Nothing laid. Nothing deleted."
else
 T0=$(date +%s); : > $D/$N.prog
 KILL(){ pkill -TERM -f "node $G"; sleep 4; pkill -f "ms-playwright/chromium"; pkill -f "vite --port"; }
 ( m=999999; mm=999999; n=0; hs=-1; while [ ! -e $D/$N.wstop ]; do d=$(DF); f=$(MF); n=$((n+1)); echo $n > $D/$N.reads
     [ "$d" -lt "$m" ] && { m=$d; echo "$m MB at $(CK)" > $D/$N.lowest; }; [ "$f" -lt "$mm" ] && { mm=$f; echo "$mm MB at $(CK)" > $D/$N.lowmem; }
     s=$(SH); [ -n "$s" ] && [ "$s" -gt "$hs" ] && { hs=$s; echo "$hs MB used at $(CK)" > $D/$N.shmhigh; }
     if [ "$d" -lt 3050 ]; then echo "UNDER THE DISK FLOOR: $d MB at $(CK)" > $D/$N.floor; KILL; break; fi
     if [ "$f" -lt 1600 ]; then echo "UNDER THE MEMORY STOP: $f MB at $(CK)" > $D/$N.memfloor; KILL; break; fi
     if [ $(( $(date +%s) - T0 )) -gt 338 ]; then echo "PAST THE WALL BOUND of 338 s at $(CK)" > $D/$N.wall; KILL; break; fi
     sleep 1; done ) &
 cd /tmp/t073
 if [ -s /tmp/t073/vite.config.ts ]; then
  echo "tree thin-07307998 donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12)" > $LG
  echo "THE READ STARTS at $(CK) on $(head -n 1 $LG | cut -c1-120)"
  echo "start $(CK) memory $(MF) disk $(DF)" >> $D/$N.prog
  env -u DONNIE_MOUTHPAGE_FILM -u DONNIE_MOUTHPAGE_ROUGH npm_config_logs_max=1000 C218_OUT=$D/$N node $G >> $LG 2>&1; RC=$?
  echo "end $(CK) rc $RC memory $(MF) disk $(DF)" >> $D/$N.prog
  echo "THE READ ENDED at $(CK): rc $RC, $(( $(date +%s) - T0 )) s; status lines of the run tree at the draw's tree: $(ST)"
 else echo "NO CHECKOUT of the draw's tree; no read"; fi
 echo "the run tree was not touched: no checkout in this start"
 cd $D; touch $D/$N.wstop; wait
 echo "ENDED FROM OUTSIDE: $(cat $D/$N.floor $D/$N.wall $D/$N.memfloor 2>/dev/null | tr '\n' ' ')(none, if nothing stands before this bracket)"
 LC_ALL=C ls $NP > $D/$N.npmlogs.after.txt
 echo "NPM'S LOGS: $(wc -l < $D/$N.npmlogs.start.txt) names before, $(wc -l < $D/$N.npmlogs.after.txt) after. NAMES GONE: $(comm -23 $D/$N.npmlogs.start.txt $D/$N.npmlogs.after.txt | wc -l) $(comm -23 $D/$N.npmlogs.start.txt $D/$N.npmlogs.after.txt | tr '\n' ' ')"
 echo "   new $(comm -13 $D/$N.npmlogs.start.txt $D/$N.npmlogs.after.txt | wc -l): $(for f in $(comm -13 $D/$N.npmlogs.start.txt $D/$N.npmlogs.after.txt); do echo -n "$(echo $f | cut -c12-19) $(grep -m1 -oE 'argv .*' $NP/$f | cut -c6-60 | tr -d '"'), logs-max $(grep -m1 -oE 'logs-max[^0-9]*[0-9]+' $NP/$f | grep -oE '[0-9]+$'); "; done)"
 echo "THE RUN TREE: HEAD $(git -C /tmp/wtJ rev-parse HEAD | cut -c1-8); status lines $(ST)"
 echo "PROCESSES LEFT of the draw's kind: $(PL)"
 echo "THE WATCHER: lowest free disk $(cat $D/$N.lowest 2>/dev/null); lowest free memory $(cat $D/$N.lowmem 2>/dev/null); highest use of /dev/shm $(cat $D/$N.shmhigh 2>/dev/null); reads $(cat $D/$N.reads 2>/dev/null)"
 echo "THE FILES KEPT: $(for t in rough film; do [ -s $D/$N.$t.json ] && echo -n "$N.$t.json $(wc -c < $D/$N.$t.json) bytes; " || echo -n "$N.$t.json NOT THERE; "; done)"
 echo "THE TOOL'S LINES ($(grep -c '' $LG 2>/dev/null) lines in the log; those that begin [c218], each cut at 700 letters):"
 grep -F '[c218]' $LG | cut -c1-700 | fold -w 190 | sed 's/^/   /'
 echo "   other lines of the log, the first 4: $(grep -vF '[c218]' $LG | sed -n '2,5p' | cut -c1-150 | tr '\n' '|')"
fi
echo "THE FILES AFTER: the standing film $(sha256sum /tmp/s113/base.film.glb | cut -c1-12), trial $(sha256sum $TR | cut -c1-12), copy $(sha256sum $CP | cut -c1-12), the third copy $(sha256sum /tmp/t7102/base.rimNormal.film.glb | cut -c1-12), the thin tree rough head $(sha256sum $SC | cut -c1-12)"
echo "AFTER at $(CK): memory $(MF) MB free; /tmp $(DF) MB free; root $(df -m / | awk 'NR==2{print $4}') MB free; /dev/shm $(SH) MB in use"
echo "It is a read and calls nothing MET."
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
C=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( C > L ? C - L : 0 )); echo "($LEFT lines left out of $C; limit $L)"
