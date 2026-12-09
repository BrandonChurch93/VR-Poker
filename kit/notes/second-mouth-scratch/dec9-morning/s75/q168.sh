#!/bin/bash
# SCRATCH q168.sh <merge>: B4972 (3)(c): the rows my tree holds and the line's does not (tests/scene.donnie.mouth-inside, mouth-rim, mouth-rows, mouth-speech), read on the joiner's pair:
# the unit project in /tmp/wtJ at <merge> with the joiner's two head files laid over Donnie's; under a wall cap of 1,200 s; wtJ put back.
C=$1; L=/tmp/g1/scene_linepair.log; rm -f /tmp/s75/q168.done $L; : > /tmp/s75/q168.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q168.prog; }
M=$(free -m | awk 'NR==2{print $7}'); P "start memory $M"; [ $M -ge 1500 ] || { P STOPPED; echo STOPPED > /tmp/s75/q168.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > /tmp/s75/q168.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/pit/line.film.glb public/assets/men/donnie-head.film.glb; cp /tmp/pit/line.rough.glb public/assets/men/donnie-head.rough.glb
echo "tree $(git rev-parse HEAD) donnie film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-12) rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-12); differs: $(git status --short | tr '\n' ' ')" > $L
timeout 1200 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts tests/scene.donnie.mouth-rim.test.ts tests/scene.donnie.mouth-rows.test.ts tests/scene.donnie.mouth-speech.test.ts --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' >> $L
P "vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $L)"
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q168.done
