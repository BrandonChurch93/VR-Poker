#!/bin/bash
# SCRATCH gate5.sh <commit> <tag> (B5753, bar M5): /tmp/don/gate_donnie.sh (tsc; the unit project on tests/faces.*, tests/talk.mouth-drawn, tests/scene.donnie.*, tests/scene.men.*)
# in /tmp/wtJ at <commit>; its json kept as /tmp/s112/gate.<tag>.json. The bytes rows are bar M3's. No file of the browser list, no men:holds. Stops under 3,000 MB of disk
# or 1,500 MB of memory. wtJ put back at 4afd7ee6e. One run at a time.
C=$1; t=$2; D=/tmp/s112; rm -f $D/gate.$t.out $D/gate.$t.done $D/gate.$t.json; cd /tmp/wtJ
git checkout -q --detach $C || { echo NOCHECKOUT > $D/gate.$t.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m / | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/gate.$t.out
if [ $M -ge 1500 ] && [ $F -ge 3000 ]; then rm -f /tmp/don/gate_donnie.json; bash /tmp/don/gate_donnie.sh 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' >> $D/gate.$t.out; cp /tmp/don/gate_donnie.json $D/gate.$t.json 2>/dev/null; else echo "STOPPED under a floor" >> $D/gate.$t.out; fi
echo "end disk $(df -m / | awk 'NR==2{print $4}')" >> $D/gate.$t.out
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/gate.$t.done
