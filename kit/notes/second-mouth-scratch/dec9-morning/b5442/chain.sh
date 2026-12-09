#!/bin/bash
# SCRATCH chain.sh (B5442 (3) then (4)): after read2.sh ends: the rough page rows on the light read tree f4e4c2c67 under cap.sh; then the gate (gateI.sh: tsc, the faces' files,
# talk.mouth-drawn, scene.donnie.*, scene.men.* in the unit project, then the bytes and room rows) on the scratch merge S. One run at a time in /tmp/wtJ.
R=f4e4c2c678709474868428b49cd5b33db05ec505; S=$(cat /tmp/s101/S); D=/tmp/s101; P=$D/chain.prog; rm -f $D/chain.done $D/part3.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
echo "start $(T)" > $P
timeout 1500 bash -c 'until [ -e /tmp/s100/read2.done ]; do sleep 3; done' || { echo "read2 never ended $(T)" > $D/chain.done; exit 1; }
echo "read2: $(cat /tmp/s100/read2.done)" >> $P; grep -q '^DONE' /tmp/s100/read2.done || { echo "read2 stopped $(T)" > $D/part3.done; echo "read2 stopped" > $D/chain.done; exit 1; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "before rough page: memory $M disk $F" >> $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/part3.done; echo STOPPED > $D/chain.done; exit 1; }
ENVV="X=1" bash /tmp/don/cap.sh $R /tmp/s100/page_rough2.log tests/world.donnie.mouthpage -t "rough"
echo "page rough: $(rg -m1 ' Tests ' /tmp/s100/page_rough2.log) | $(cat /tmp/s100/page_rough2.log.capdone) $(T)" >> $P; echo "PART3 $(T)" > $D/part3.done
[ -e /tmp/s100/page_rough2.log.stall ] && { echo "STALL rough page $(T)" > $D/chain.done; exit 1; }
bash /tmp/s75/gateI.sh $S > $D/gate.run 2>&1; cp /tmp/s75/gateI.out $D/gate.out; cp /tmp/s75/gateI.json $D/gate.json 2>/dev/null; cp /tmp/s75/gateI.bytes.log $D/gate.bytes.log 2>/dev/null
echo "gate $(cat /tmp/s75/gateI.pre) | $(cat /tmp/s75/gateI.done) | $(rg -m1 ' Tests ' $D/gate.out | sed -E 's/\x1b\[[0-9;]*m//g') | $(rg -m1 'Duration' $D/gate.out | sed -E 's/\x1b\[[0-9;]*m//g' | cut -c1-40)" >> $P
cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . 2>/dev/null; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(T)" > $D/chain.done
