#!/bin/bash
# SCRATCH q49.sh: the mend's file (commit B, not yet made) laid over 58b12ff7: rough at 0.6 (tree's own, g1), rough g1 at 0.8, film tree's own at 0.6;
# then, when /tmp/s75/commitB.sha holds a commit, the whole gate on it; then the film trial f3 (b48f5f03 + ends on film, left alone) and b48f5f03 on the page's film rows at 0.8, and f3 on the unit rows.
C=58b12ff70cbb0849e740947b6d8d8dd54df16788; rm -f /tmp/s75/q49.done /tmp/s75/q49.prog; exec > /tmp/s75/q49.out 2>&1
P() { echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q49.prog; }
rm -rf /tmp/lay; cp -r /tmp/layB /tmp/lay
ENVV="" bash /tmp/don/oneb.sh $C /tmp/slit/pg_B_treeR06.log tests/world.donnie.mouthpage -t rough; P treeR06
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/g1.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_B_g1R06.log tests/world.donnie.mouthpage -t rough; P g1R06
rm -rf /tmp/lay; cp -r /tmp/layB08 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/g1.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_B_g1R08.log tests/world.donnie.mouthpage -t rough; P g1R08
rm -rf /tmp/lay; cp -r /tmp/layB /tmp/lay
ENVV="" bash /tmp/don/oneb.sh $C /tmp/slit/pg_B_treeF06.log tests/world.donnie.mouthpage -t film; P treeF06
rm -rf /tmp/lay
until [ -s /tmp/s75/commitB.sha ]; do sleep 3; done; CB=$(cat /tmp/s75/commitB.sha)
if [ "$CB" != none ]; then
  cd /tmp/wtJ && git checkout -q --detach $CB && git -C /home/user/workspace/vr-poker archive $CB pipeline/look/bench/hands_tools | tar -x -C /tmp/wtJ; bash /tmp/don/gate_full.sh; P gateB
  cp /tmp/don/gate.out /tmp/s75/gateB.out; cp /tmp/don/gate.bytes.log /tmp/s75/gateB.bytes.log; cp /tmp/don/gate_donnie.json /tmp/s75/gateB.json; echo G > /tmp/s75/gateB.done
  C=$CB
fi
bash /tmp/don/build2.sh f3 film /tmp/don/t18/f3.fit.json > /tmp/s75/f3.build 2>&1; P f3built
rm -rf /tmp/lay; cp -r /tmp/lay08 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/f3.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_f3F08.log tests/world.donnie.mouthpage -t film; P f3F08
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/g1.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_C_b48F08.log tests/world.donnie.mouthpage -t film; P b48F08
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s75/q49.done
