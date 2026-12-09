#!/bin/bash
# sheet9b.sh: B4995 (1) and (2), one thing after the other.
# (1) the rough stills for the short sheet: the laugh close (13.3 degrees) of the head's pair n as laid (/tmp/vinB/inn, rough blob b8de1b3f) and of the refit VT82n's rough.
# (2) row 1 again: the joiner's unread tip c6d8dcd4 laid in /tmp/wt231 with Vince's head's two pin files of 4a8d41e8 (agent/head-vince) in their place;
#     tests/faces.head.vince.test.ts alone, project unit, with the pair as laid (jp0) and with the refit's two files (jp1). No test file touched. Then the draws' tree back.
cd /home/user/workspace/VR-Poker; rm -f /tmp/vinB/sheet9b.done; W=/home/user/workspace/VR-Poker
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') $(date +%T); MB before the draw $(df -m / | tail -1 | awk '{print $4}')"
if [ $(df -m / | tail -1 | awk '{print $4}') -ge 700 ]; then
  bash pipeline/mouth/trials/b4213/vparts.sh pairn /tmp/vinB/inn/vince-head.rough.glb rough seat6
  bash pipeline/mouth/trials/b4213/vparts.sh vt82n /tmp/vinB/VT82n/vince-head.rough.glb rough seat6
else echo "NO DRAW: under 700 MB"; fi
echo "MB after the draws $(df -m / | tail -1 | awk '{print $4}')"
O=/tmp/vinB/gatep; mkdir -p $O; C=c6d8dcd4af481f93af264259fa6192f18031395c; H=4a8d41e8195415e06dd976f223f06455608929cc
echo "guard load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') $(date +%T)"
bash /tmp/mi/laytree.sh $C > $O/jp0.lay 2>&1; cd /tmp/wt231 || exit 1
git -C $W cat-file blob $C:src/faces/head.ts > src/faces/head.ts
for f in shape_pins.json shape_pins.points.json; do git -C $W cat-file blob $H:pipeline/heads/vince/tripo/$f > pipeline/heads/vince/tripo/$f; echo "$f blob $(git hash-object pipeline/heads/vince/tripo/$f)"; done
g() { S=$(date +%s); for t in film rough; do echo "$1 vince-head.$t.glb blob $(git hash-object public/assets/men/vince-head.$t.glb | cut -c1-8)"; done
  node node_modules/vitest/vitest.mjs run --project unit tests/faces.head.vince.test.ts --reporter=default --reporter=json --outputFile=$O/$1.json > $O/$1.log 2>&1; echo "$1 exit $? wall $(( $(date +%s) - S )) s $(date +%T)"; }
g jp0
for t in film rough; do cp /tmp/vinB/VT82n/vince-head.$t.glb public/assets/men/vince-head.$t.glb; done
g jp1
for t in film rough; do git -C $W cat-file blob $C:public/assets/men/vince-head.$t.glb > public/assets/men/vince-head.$t.glb; done
for f in shape_pins.json shape_pins.points.json; do git -C $W cat-file blob $C:pipeline/heads/vince/tripo/$f > pipeline/heads/vince/tripo/$f; done
bash /tmp/mi/laytree.sh db815417ad0131ac03a38ec32e9ac8a7790b3651 > $O/back.lay 2>&1; cp /tmp/mi/scratchsave/head.caee.ts /tmp/wt231/src/faces/head.ts
echo "back: head.ts $(git -C /tmp/wt231 hash-object /tmp/wt231/src/faces/head.ts | cut -c1-8); $(tail -1 $O/back.lay | cut -c1-160); disk $(df -m / | tail -1 | awk '{print $4}') MB"
echo done > /tmp/vinB/sheet9b.done
