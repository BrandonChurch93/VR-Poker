#!/bin/bash
# vt82ngate.sh: B4967 (4)(c) / B4982. The gate's four rows on the refit (VT82's recipe fitted over pair n: VT82n). The joiner's unread tip c6d8dcd4
# (agent/whole-game-upper-unread-2; its Vince pair is the head's pair n, film blob 72111dd2, rough b8de1b3f) is laid in /tmp/wt231 by files (laytree.sh);
# tests/faces.head.vince.test.ts alone, project `unit` (no browser file, B2057), is read on it as laid (jn0, the standing pair) and again with the refit's
# two files in the two head files' place, nothing else (jn1). No test file is touched; one thing at a time. Then the draws' tree is laid back.
O=/tmp/vinB/gaten; rm -f $O/gate.done; C=c6d8dcd4af481f93af264259fa6192f18031395c; W=/home/user/workspace/VR-Poker
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') disk $(df -m / | tail -1 | awk '{print $4}') $(date +%T)"
bash /tmp/mi/laytree.sh $C > $O/jn0.lay 2>&1; cd /tmp/wt231 || exit 1
git -C $W cat-file blob $C:src/faces/head.ts > src/faces/head.ts
g() { S=$(date +%s); for t in film rough; do echo "$1 vince-head.$t.glb blob $(git hash-object public/assets/men/vince-head.$t.glb | cut -c1-8) sha256 $(sha256sum public/assets/men/vince-head.$t.glb | cut -c1-12)"; done
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1 exit $? wall $(( $(date +%s) - S )) s $(date +%T)"; }
tail -1 $O/jn0.lay | cut -c1-200
g jn0
for t in film rough; do cp /tmp/vinB/VT82n/vince-head.$t.glb public/assets/men/vince-head.$t.glb; done
g jn1
for t in film rough; do git -C $W cat-file blob $C:public/assets/men/vince-head.$t.glb > public/assets/men/vince-head.$t.glb; done
bash /tmp/mi/laytree.sh db815417ad0131ac03a38ec32e9ac8a7790b3651 > $O/back.lay 2>&1; cp /tmp/mi/scratchsave/head.caee.ts /tmp/wt231/src/faces/head.ts
echo "back: head.ts $(git -C /tmp/wt231 hash-object /tmp/wt231/src/faces/head.ts | cut -c1-8); $(tail -1 $O/back.lay | cut -c1-160); disk $(df -m / | tail -1 | awk '{print $4}') MB"
echo done > $O/gate.done
