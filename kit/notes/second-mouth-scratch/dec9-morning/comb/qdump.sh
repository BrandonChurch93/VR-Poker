#!/bin/bash
# SCRATCH qdump.sh <merge> <name> <rough.glb>: the comb's forecast, no build. Runs a scratch copy of tests/scene.donnie.mouth-inside.test.ts (one print added:
# for every px of the upper row in the seat's cell, the three points under it, their weights, its paint and its light by the lamps) in the unit project on <merge>
# with <rough.glb> laid over Donnie's rough head in /tmp/wtJ. Out: /tmp/s91/dump_<name>.rough.json and .film.json, log /tmp/s91/dump_<name>.log. wtJ is put back.
C=$1; N=$2; RG=$3; D=/tmp/s91/qdump.$N; rm -f $D.done
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo "STOPPED memory $M disk $F" > $D.done; exit 1; }
back(){ cd /tmp/wtJ; rm -f tests/scene.donnie.mouth-inside.dump.test.ts; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D.done; exit 1; }
cp $RG public/assets/men/donnie-head.rough.glb; cp /tmp/s91/scene.donnie.mouth-inside.dump.test.ts tests/
L=/tmp/s91/dump_$N.log; echo "tree $(git rev-parse HEAD) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L
COMB_DUMP=/tmp/s91/dump_$N timeout 600 npx vitest run --project unit tests/scene.donnie.mouth-inside.dump.test.ts --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' >> $L
E=${PIPESTATUS[0]}; back
echo "ALL exit $E $(rg -m1 ' Tests ' $L) stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D.done
