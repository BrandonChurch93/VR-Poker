#!/bin/bash
# SCRATCH b6709_make.sh <print limit> (B6709 (4), the lead's word, clock 7:57 PM MT Dec 11): ONE make in /tmp, NO draw.
# The trial's make again (B6650: the same tool, the same scratch head /tmp/h6640/head.scratch.glb of commit 7fd82c7c, the same road
# /tmp/l11/l11_make.sh: make_piece.py, fit_mouth.py, teeth_nodes.py) with ONE line of the fit's copy changed: rings.backMm 2.0 -> 1.0.
# It is a read of what makes the 6 loop rows' 2.000 mm, no more: the value is named for nothing, offered to no one, laid nowhere.
# The tool's copy is a copy of /tmp/l99/s6650tool (kept by the lead's word; no line of it is changed) at /tmp/l99/s6709tool.
# Out: /tmp/l11/bk1.film.glb and its reports. Nothing in the clone is touched. One process at a time. Stops under the floors
# (memory 1,640 MB and 1,640 MB on / to start; disk 3,250 MB on /tmp to start).
LIM=${1:-20}; D=/tmp/l99; O=$D/b6709.make.out; : > $O; S=/tmp/h6640/head.scratch.glb; SC=7fd82c7c9f538704fb996e2c9c6a83843e952364; T=$D/s6709tool; F=$T/fit/donnie.json
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }; RT(){ df -m / | awk 'NR==2{print $4}'; }; MF(){ free -m | awk 'NR==2{print $7}'; }
FIN(){ n=$(wc -l < $O); head -n $LIM $O | cut -c1-420; echo "($(( n > LIM ? n - LIM : 0 )) lines left out of $n; limit $LIM)"; }
echo "start $(CK) disk $(DF) root $(RT) memory $(MF)" >> $O
[ $(MF) -ge 1640 ] && [ $(RT) -ge 1640 ] && [ $(DF) -ge 3250 ] || { echo "STOPPED under a floor" >> $O; FIN; exit 1; }
[ $(pgrep -f 'vitest|t17_chain|t19_far|cap.sh|onec.sh' | wc -l) -eq 0 ] || { echo "STOPPED: a draw is open" >> $O; FIN; exit 1; }
[ -s $S ] && [ "$(sha256sum $S | cut -c1-8)" = 13409779 ] || { echo "STOPPED: the scratch head is not the file said" >> $O; FIN; exit 1; }
[ "$(sha256sum $D/s6650tool/fit/donnie.json | cut -c1-8)" = 6f35b0bf ] || { echo "STOPPED: the trial's fit file is not 6f35b0bf" >> $O; FIN; exit 1; }
rm -rf $T; cp -r $D/s6650tool $T; rm -rf $T/built/__pycache__
sed -n '168p' $F | grep -q '"rings"' && sed -n '170p' $F | grep -qE '"backMm": *2(\.0)?\b' || { echo "STOPPED: the fit's lines 168 and 170 are not as said: $(sed -n '168p;170p' $F | tr -s ' ' | tr '\n' '|')" >> $O; rm -rf $T; FIN; exit 1; }
sed -i -E '170s/("backMm": *)2(\.0)?/\11.0/' $F
echo "the fit's copy: lines that differ from the trial's fit $(diff $D/s6650tool/fit/donnie.json $F | grep -c '^[<>]') (2 says one line); line 170 now: $(sed -n '170p' $F | tr -d ' '); the other backMm lines of the file: $(grep -n 'backMm' $F | grep -v '^170:' | tr -d ' ' | tr '\n' ';'); sha $(sha256sum $F | cut -c1-8)" >> $O
sed -n '170p' $F | grep -qE '"backMm": *1\.0' || { echo "STOPPED: line 170 did not take the change" >> $O; FIN; exit 1; }
for f in fit_mouth.py teeth_nodes.py make_piece.py glbio.py flesh.py; do echo "tool $f: $(cmp -s $D/s6650tool/$f $T/$f && echo SAME-AS-THE-TRIAL || echo NOT-THE-SAME)" >> $O; done
bash /tmp/l11/l11_make.sh bk1 $T film $S $SC
echo "make: $(tail -n 1 /tmp/l11/bk1.film.log | cut -c1-120); exits: $(grep -c 'exit 0' /tmp/l11/bk1.film.log) of 3 at 0: $(grep -h 'exit' /tmp/l11/bk1.film.log | cut -c1-40 | tr '\n' ';')" >> $O
echo "the make's last line if a step stopped: fit: $(tail -n 1 /tmp/l11/bk1.film.fit.log | cut -c1-200)" >> $O
echo "the make's files, in B: $(for f in /tmp/l11/bk1.film.*; do echo "$(basename $f) $(stat -c %s $f)"; done | tr '\n' ';')" >> $O
echo "against the trial: $(( $(stat -c %s /tmp/l11/bk1.film.glb 2>/dev/null || echo 0) - $(stat -c %s /tmp/l11/s6650.film.glb) )) B more; same bytes: $(cmp -s /tmp/l11/bk1.film.glb /tmp/l11/s6650.film.glb && echo YES || echo NO); the trial still $(sha256sum /tmp/l11/s6650.film.glb | cut -c1-8)" >> $O
echo "the reports' rings lines: trial $(grep -m1 'firstRingPointsOnTheLipsEdge' /tmp/l11/s6650.film.json | tr -d ' ') $(grep -m1 'farthestMoveMm' /tmp/l11/s6650.film.json | tr -d ' '); the make $(grep -m1 'firstRingPointsOnTheLipsEdge' /tmp/l11/bk1.film.json | tr -d ' ') $(grep -m1 'farthestMoveMm' /tmp/l11/bk1.film.json | tr -d ' ')" >> $O
rm -rf $T/built/__pycache__
echo "end $(CK) disk $(DF) root $(RT) memory $(MF); the tool's copy stays at $T, $(du -sm $T | cut -f1) MB; s6650tool's fit still $(sha256sum $D/s6650tool/fit/donnie.json | cut -c1-8)" >> $O
FIN
