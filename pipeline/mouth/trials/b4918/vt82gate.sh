#!/bin/bash
# vt82gate.sh: B4918 (3), VT82's gate. Two commits laid one after the other in /tmp/wt231 by files (laytree.sh): j0 = the join's tip 0c9c5c51d (agent/
# whole-game-upper; its Vince pair is the head's pair x, film blob c7ad6fb5, rough 83483fad: the standing pair) and j1 = scratch 34d4d3a15 (never pushed) =
# j0 with VT82's pair in the two head files' place, nothing else. On each: B446's line (tsc, the three whole-night files, each alone), then the groups
# tests/faces., tests/head. and Vince's other rows (tests/scene.vince. tests/world.vince. tests/talk.mouth tests/pipeline.mouth.bytes), each alone, project
# `unit` (no browser file, B2057). No test file is touched; one thing at a time.
O=/tmp/vinB/gate; rm -f $O/gate.done
run() { n=$1; C=$2
  echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | tail -1 | awk '{print $4}') $(date +%T)"
  bash /tmp/mi/laytree.sh $C > $O/$n.lay 2>&1; cd /tmp/wt231 || exit 1
  git -C /home/user/workspace/VR-Poker cat-file blob $C:src/faces/head.ts > src/faces/head.ts   # the tree held a scratch head.ts for the draws (vgate3.sh): the commit's own is laid
  echo "src/faces/head.ts blob $(git hash-object src/faces/head.ts | cut -c1-8), the commit's $(git -C /home/user/workspace/VR-Poker rev-parse $C:src/faces/head.ts | cut -c1-8)" >> $O/$n.lay
  for t in film rough; do echo "vince-head.$t.glb blob $(git hash-object public/assets/men/vince-head.$t.glb | cut -c1-8) sha256 $(sha256sum public/assets/men/vince-head.$t.glb | cut -c1-12)"; done >> $O/$n.lay
  bash /tmp/mi/b446.sh > $O/$n.b446.out 2>&1
  g() { S=$(date +%s); node node_modules/vitest/vitest.mjs run --project unit "${@:2}" --reporter=default --reporter=json --outputFile=$O/$n.$1.json > $O/$n.$1.log 2>&1; echo "$n $1 exit $? wall $(( $(date +%s) - S )) s $(date +%T)"; }
  g faces tests/faces.; g head tests/head.; g vince tests/scene.vince. tests/world.vince. tests/talk.mouth tests/pipeline.mouth.bytes
  cat $O/$n.lay | tail -4; cat $O/$n.b446.out; }
run j0 0c9c5c51d63e94a34da1945375a10a47f8f682c5
run j1 34d4d3a15d22e003f3a812280be9719b11cf60a6
# the draws' tree laid back as it stood before the gate (vgate3.sh's last lines): db815417's files with the scratch head.ts
bash /tmp/mi/laytree.sh db815417ad0131ac03a38ec32e9ac8a7790b3651 > $O/back.lay 2>&1; cp /tmp/mi/scratchsave/head.caee.ts /tmp/wt231/src/faces/head.ts
echo "back: head.ts $(git -C /tmp/wt231 hash-object /tmp/wt231/src/faces/head.ts | cut -c1-8); $(head -1 $O/back.lay)"
echo done > $O/gate.done
