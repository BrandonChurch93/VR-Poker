#!/bin/bash
# SCRATCH gate.sh <commit> (B5278 (4)): on the fit-as-files commit, one after the other in /tmp/wtJ: the whole unit gate with tsc (gateI.sh), the joiner's three (threeI.sh),
# the holds' rows before and after the men's own tool (nothing of theirs kept), then the film page rows in the browser project under cap.sh. Each part's end is written to gate.prog.
C=$1; D=/tmp/s93/gate; rm -f $D.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "start $(T) memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') commit $C" > $D.prog
bash /tmp/s75/gateI.sh $C > $D.gateI.run 2>&1; cp /tmp/s75/gateI.out /tmp/s93/gate.f.out; cp /tmp/s75/gateI.json /tmp/s93/gate.f.json; cp /tmp/s75/gateI.bytes.log /tmp/s93/gate.f.bytes.log 2>/dev/null
echo "gate $(cat /tmp/s75/gateI.pre) | $(cat /tmp/s75/gateI.done) | $(rg -m1 ' Tests ' /tmp/s93/gate.f.out) | $(rg -m1 'Duration' /tmp/s93/gate.f.out)" >> $D.prog
cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . 2>/dev/null
bash /tmp/s75/threeI.sh $C > $D.three.run 2>&1; cp /tmp/s75/threeI.out /tmp/s93/three.f.out; echo "three $(rg -c 'passed' /tmp/s93/three.f.out) lines passed; $(T)" >> $D.prog
echo PART1 > $D.part1
bash /tmp/s93/lips3.sh $C > $D.lips.run 2>&1; echo "lips $(tail -n +2 /tmp/s93/lips3.log | tr '\n' '|' | cut -c1-900)" >> $D.prog
cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . 2>/dev/null; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
ENVV="X=1" bash /tmp/don/cap.sh $C /tmp/s93/page_fitfiles.film.log tests/world.donnie.mouthpage -t "film"
echo "page $(rg -m1 ' Tests ' /tmp/s93/page_fitfiles.film.log) | $(cat /tmp/s93/page_fitfiles.film.log.capdone)" >> $D.prog
echo "DONE wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(T)" > $D.done
