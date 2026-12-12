#!/bin/bash
# SCRATCH b6727_make.sh <print limit> (B6727 (3), the lead's YES, once, clock 8:35 PM MT Dec 11): ONE make in /tmp, NO draw, then c142.py on it.
# The trial's make again (B6650: the same tool, the same scratch head /tmp/h6640/head.scratch.glb of commit 7fd82c7c, the same road
# /tmp/l11/l11_make.sh: make_piece.py, fit_mouth.py, teeth_nodes.py) with ONE line of the fit's copy changed: edgeBack.film's "mm" 2.0 -> 1.0 (line 345).
# It is a measure of where six points stand, no more: made on scratch, drawn by no page, placed nowhere, named to the lead only.
# B5194 stands for any draw, sheet, offer or placed file with a changed edgeBack.film. The value is named for nothing.
# The tool's copy is a copy of /tmp/l99/s6650tool (kept; no line of it is changed) at /tmp/l99/s6727tool.
# Out: /tmp/l11/eb1.film.glb and its reports; /tmp/l99/c142.eb1.out. Nothing in the clone is touched. One process at a time.
# Floors to start: memory 1,640 MB; 3,250 MB free on / and on /tmp.
LIM=${1:-20}; D=/tmp/l99; O=$D/b6727.make.out; : > $O; S=/tmp/h6640/head.scratch.glb; SC=7fd82c7c9f538704fb996e2c9c6a83843e952364; T=$D/s6727tool; F=$T/fit/donnie.json
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }; RT(){ df -m / | awk 'NR==2{print $4}'; }; MF(){ free -m | awk 'NR==2{print $7}'; }
FIN(){ n=$(wc -l < $O); head -n $LIM $O | cut -c1-520; echo "($(( n > LIM ? n - LIM : 0 )) lines left out of $n; limit $LIM)"; }
echo "start $(CK) disk $(DF) root $(RT) memory $(MF)" >> $O
[ $(MF) -ge 1640 ] && [ $(RT) -ge 3250 ] && [ $(DF) -ge 3250 ] || { echo "STOPPED under a floor" >> $O; FIN; exit 1; }
[ $(pgrep -f 'vitest|t17_chain|t19_far|cap.sh|onec.sh|l11_make|fit_mouth' | wc -l) -eq 0 ] || { echo "STOPPED: a process is open" >> $O; FIN; exit 1; }
[ ! -e /tmp/l11/eb1.film.glb ] && [ ! -e $T ] || { echo "STOPPED: the make's name or the tool's copy is there already; the YES was for once" >> $O; FIN; exit 1; }
[ -s $S ] && [ "$(sha256sum $S | cut -c1-8)" = 13409779 ] || { echo "STOPPED: the scratch head is not the file said" >> $O; FIN; exit 1; }
[ "$(sha256sum $D/s6650tool/fit/donnie.json | cut -c1-8)" = 6f35b0bf ] || { echo "STOPPED: the trial's fit file is not 6f35b0bf" >> $O; FIN; exit 1; }
cp -r $D/s6650tool $T; rm -rf $T/built/__pycache__
sed -n '340p' $F | grep -q '"edgeBack"' && sed -n '341p' $F | grep -q '"film"' && sed -n '345p' $F | grep -qE '"mm": *2(\.0)?\b' || { echo "STOPPED: the fit's lines 340, 341 and 345 are not as said: $(sed -n '340p;341p;345p' $F | tr -s ' ' | tr '\n' '|')" >> $O; rm -rf $T; FIN; exit 1; }
sed -i -E '345s/("mm": *)2(\.0)?/\11.0/' $F
echo "the fit's copy: lines that differ from the trial's fit $(diff $D/s6650tool/fit/donnie.json $F | grep -c '^[<>]') (2 says one line); lines 340 to 347 now: $(sed -n '340,347p' $F | tr -d ' ' | tr '\n' ' '); fit copy $(sha256sum $F | cut -c1-8)" >> $O
sed -n '345p' $F | grep -qE '"mm": *1\.0' && [ "$(diff $D/s6650tool/fit/donnie.json $F | grep -c '^[<>]')" = 2 ] || { echo "STOPPED: line 345 did not take the change alone" >> $O; FIN; exit 1; }
for f in fit_mouth.py teeth_nodes.py make_piece.py glbio.py flesh.py; do echo "tool $f: $(cmp -s $D/s6650tool/$f $T/$f && echo SAME-AS-THE-TRIAL || echo NOT-THE-SAME)" >> $O; done
bash /tmp/l11/l11_make.sh eb1 $T film $S $SC
echo "make: $(tail -n 1 /tmp/l11/eb1.film.log | cut -c1-120); exits: $(grep -c 'exit 0' /tmp/l11/eb1.film.log) of 3 at 0: $(grep -h 'exit' /tmp/l11/eb1.film.log | cut -c1-40 | tr '\n' ';')" >> $O
echo "the make's last line if a step stopped: fit: $(tail -n 1 /tmp/l11/eb1.film.fit.log | cut -c1-200)" >> $O
echo "the make's files, in B: $(for f in /tmp/l11/eb1.film.*; do echo "$(basename $f) $(stat -c %s $f)"; done | tr '\n' ';')" >> $O
echo "against the trial: $(( $(stat -c %s /tmp/l11/eb1.film.glb 2>/dev/null || echo 0) - $(stat -c %s /tmp/l11/s6650.film.glb) )) B more; same bytes: $(cmp -s /tmp/l11/eb1.film.glb /tmp/l11/s6650.film.glb && echo YES || echo NO); the trial still $(sha256sum /tmp/l11/s6650.film.glb | cut -c1-8); bk1 still $(sha256sum /tmp/l11/bk1.film.glb | cut -c1-8)" >> $O
echo "the reports' edgeBack blocks: trial: $(grep -A 12 '"edgeBack"' /tmp/l11/s6650.film.json | tr -d ' \n' | cut -c1-200) | the make: $(grep -A 12 '"edgeBack"' /tmp/l11/eb1.film.json | tr -d ' \n' | cut -c1-200)" >> $O
echo "the reports' rings lines: trial $(grep -m1 'farthestMoveMm' /tmp/l11/s6650.film.json | tr -d ' '); the make $(grep -m1 'farthestMoveMm' /tmp/l11/eb1.film.json | tr -d ' '); report lines that differ from the trial's: $(diff /tmp/l11/s6650.film.json /tmp/l11/eb1.film.json | grep -c '^[<>]')" >> $O
rm -rf $T/built/__pycache__
echo "make end $(CK) disk $(DF) root $(RT) memory $(MF); the tool's copy stays at $T, $(du -sm $T | cut -f1) MB; s6650tool's fit still $(sha256sum $D/s6650tool/fit/donnie.json | cut -c1-8)" >> $O
if [ -s /tmp/l11/eb1.film.glb ] && [ -s /tmp/l11/eb1.film.json ]; then
  (cd $D && timeout 120 python3 -B c142.py /tmp/s113/base.film.glb page_c124.film.log page_c115.film.log page_c114.film.log page_c112.film.log 40 /tmp/l11/eb1.film.glb /tmp/h6640/head.scratch.glb /tmp/l11/eb1.film.json > c142.eb1.out 2>&1; echo "c142 exit $?" >> $O)
  echo "c142 on the make: $(wc -l < $D/c142.eb1.out) lines; lines that differ from the trial's print: $(diff $D/c142.out $D/c142.eb1.out | grep -c '^[<>]'); from bk1's: $(diff $D/c142.bk1.out $D/c142.eb1.out | grep -c '^[<>]')" >> $O
  grep -E '^\(i\) The 6 at|^\(i\) FROM|^\(i\) Of the 75' $D/c142.eb1.out | cut -c1-330 >> $O
  grep -E '^\(ii\)' $D/c142.eb1.out | tr '|' '\n' | cut -c1-110 >> $O
else echo "c142 NOT RUN: the make gave no file" >> $O; fi
echo "end $(CK) disk $(DF) root $(RT) memory $(MF); far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. No draw was run; no count is counted anew." >> $O
FIN
