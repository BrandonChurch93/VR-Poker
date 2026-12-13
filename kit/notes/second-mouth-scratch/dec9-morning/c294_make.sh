#!/bin/bash
# SCRATCH c294_make.sh <print limit> <label> -- B7362 (4), the lead's grant, ONCE: ONE make in /tmp alone, NO draw.
# It is c293_make.sh with the tool, the copy's place, the out's place and the fit's sha changed, no step changed:
# the trial's tool copy (/tmp/l99/s6650tool, kept, in no commit, fit_mouth.py 208ef277) on the joined line's head of record, 54b92e77
# (sha256 657a61c8cad6, /tmp/l99/rk11, of commit b9939e9f), film tier. The steps of /tmp/l11/l11_make.sh: make_piece.py, fit_mouth.py,
# teeth_nodes.py, as they stand, no line changed (make_piece.py and teeth_nodes.py are not mine).
# The tool is run from a COPY at /tmp/l99/b7362tool, so /tmp/l99/s6650tool is written by nothing. Out: /tmp/l99/b7362make/<label>.film.*.
# MOST 88 s for the three steps together (the lead's bound): each step gets the lesser of its own bound (120, 280, 60 s) and what is
# left of the 88 s. No bound is lengthened. A step that fails stops the make. It DELETES NOTHING (the raw file stays).
# Floors to start: memory 1,640 MB; 3,250 MB free on / and on /tmp. Nothing in the clone is touched. No head file is changed.
LIM=${1:?print limit}; N=${2:?label}; D=/tmp/l99; O=$D/c294.$N.full.txt; OUT=$D/b7362make; T=$D/b7362tool; SRC=$D/s6650tool
I=$D/rk11/public__assets__men__donnie-head.film.glb; C=b9939e9f8932e40a0b189be4f89512ab22c40652; TR=film; export PYTHONDONTWRITEBYTECODE=1
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }; RT(){ df -m / | awk 'NR==2{print $4}'; }; MF(){ free -m | awk 'NR==2{print $7}'; }
FIN(){ n=$(wc -l < $O); head -n $LIM $O | cut -c1-400; echo "($(( n > LIM ? n - LIM : 0 )) lines left out of $n; limit $LIM; the whole print in $O)"; }
SRCSUM(){ (cd $SRC && find . -type f | LC_ALL=C sort | xargs sha256sum | sha256sum | cut -c1-12); }
[ ! -e $O ] || { echo "c294_make.sh: label $N used; nothing run."; exit 3; }
echo "c294_make, the ONE make of B7362 (4), label $N. start $(CK) disk $(DF) root $(RT) memory $(MF)" > $O
F=""
[ $(MF) -ge 1640 ] || F="$F; memory under 1,640 MB"
[ $(RT) -ge 3250 ] && [ $(DF) -ge 3250 ] || F="$F; disk under 3,250 MB"
[ $(pgrep -f 'vitest|cap.sh|l11_make|fit_mouth|make_piece|teeth_nodes|ms-playwright' | wc -l) -eq 0 ] || F="$F; a process is open"
[ ! -e $OUT ] && [ ! -e $T ] || F="$F; the make's out or the tool's copy is there already; the grant was for once"
[ "$(sha256sum $I | cut -c1-12)" = 657a61c8cad6 ] || F="$F; the head in is not 657a61c8cad6"
[ "$(sha256sum $SRC/fit_mouth.py | cut -c1-8)" = 208ef277 ] || F="$F; the tool's fit_mouth.py is not 208ef277"
if [ -n "$F" ]; then echo "NOT STARTED:$F. Nothing made. Nothing deleted." >> $O; FIN; exit 1; fi
S0=$(SRCSUM)
cp -r $SRC $T; mkdir -p $OUT
echo "the tool's copy $T: $(diff -rq $SRC $T | wc -l) files differ from $SRC; fit/donnie.json $(sha256sum $T/fit/donnie.json | cut -c1-8); fit_mouth.py $(sha256sum $T/fit_mouth.py | cut -c1-8); make_piece.py $(sha256sum $T/make_piece.py | cut -c1-8); teeth_nodes.py $(sha256sum $T/teeth_nodes.py | cut -c1-8); in $(sha256sum $I | cut -c1-12); from $C" >> $O
T0=$(date +%s); LEFT(){ echo $(( 88 - ( $(date +%s) - T0 ) )); }; B(){ l=$(LEFT); [ $l -lt $1 ] && echo $l || echo $1; }
R1=NOT_RUN; R2=NOT_RUN; R3=NOT_RUN
b=$(B 120); timeout $b python3 -B $T/make_piece.py $T/built > $OUT/$N.$TR.piece.log 2>&1; R1=$?
echo "make_piece exit $R1 (bound $b s; $(( $(date +%s) - T0 )) s gone); piece.$TR.npz $(sha256sum $T/built/piece.$TR.npz 2>/dev/null | cut -c1-8), the kept tool's $(sha256sum $SRC/built/piece.$TR.npz 2>/dev/null | cut -c1-8)" >> $O
if [ $R1 -eq 0 ] && [ $(LEFT) -gt 0 ]; then
  b=$(B 280); timeout $b python3 -B $T/fit_mouth.py --man donnie --tier $TR --in $I --out $OUT/$N.$TR.raw.glb --report $OUT/$N.$TR.json --from $C > $OUT/$N.$TR.fit.log 2>&1; R2=$?
  echo "fit exit $R2 (bound $b s; $(( $(date +%s) - T0 )) s gone)" >> $O
fi
if [ "$R2" = 0 ] && [ $(LEFT) -gt 0 ]; then
  b=$(B 60); timeout $b python3 -B $T/teeth_nodes.py $OUT/$N.$TR.raw.glb $OUT/$N.$TR.glb --material donnie_clay_teeth --report $OUT/$N.$TR.nodes.json > $OUT/$N.$TR.nodes.log 2>&1; R3=$?
  echo "nodes exit $R3 (bound $b s; $(( $(date +%s) - T0 )) s gone)" >> $O
fi
echo "THE MAKE: exits $R1 $R2 $R3; $(( $(date +%s) - T0 )) s of most 88 s; end $(CK) disk $(DF) root $(RT) memory $(MF)" >> $O
if [ "$R3" = 0 ] && [ -s $OUT/$N.$TR.glb ]; then echo "MADE: $OUT/$N.$TR.glb sha256 $(sha256sum $OUT/$N.$TR.glb | cut -c1-12), $(stat -c %s $OUT/$N.$TR.glb) bytes; the raw file kept, $(stat -c %s $OUT/$N.$TR.raw.glb) bytes" >> $O
else echo "NOT MADE. The last lines of the logs:" >> $O; for l in piece fit nodes; do [ -s $OUT/$N.$TR.$l.log ] && tail -n 4 $OUT/$N.$TR.$l.log | cut -c1-300 | sed "s/^/   $l: /" >> $O; done; fi
echo "AFTER: the kept tool $SRC $( [ "$(SRCSUM)" = "$S0" ] && echo 'as it was' || echo 'CHANGED' ) ($S0); the head in $(sha256sum $I | cut -c1-12); processes left $(pgrep -f 'fit_mouth|make_piece|teeth_nodes' | wc -l); files in $OUT: $(ls $OUT | wc -l), $(du -sm $OUT | cut -f1) MB; the copy $(du -sm $T | cut -f1) MB" >> $O
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw." >> $O
echo "No draw. Nothing in the clone touched. No head file changed. Nothing deleted. It names no value and calls nothing MET." >> $O
FIN
