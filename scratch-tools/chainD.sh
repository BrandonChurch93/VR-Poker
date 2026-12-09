#!/bin/bash
cd /home/user/workspace/carryj
D=8f93f9a10f4ea9a9be3db4dfd6a12192df7ceaad
bash /tmp/scratch/q261.sh $D d1a tests/men.reachjoins.test.ts > /tmp/scratch/d1a.out 2>&1
echo "d1a exit $?" >> /tmp/scratch/chainD.log
bash /tmp/scratch/q451.sh tr635 $D zz.trial635.test.ts /tmp/scratch/p8/zz.donniemanP.ts /tmp/scratch/p12/zz.donnieman635.ts > /tmp/scratch/tr635.out 2>&1
echo "tr635 exit $?" >> /tmp/scratch/chainD.log
bash /tmp/scratch/q451.sh sw2 $D zz.stepw.donnie.test.ts /tmp/scratch/p8/zz.donniemanP.ts /tmp/scratch/p12/zz.donnieman635.ts > /tmp/scratch/sw2.out 2>&1
echo "sw2 exit $?" >> /tmp/scratch/chainD.log
TZ=America/Boise date +%T > /tmp/scratch/chainD.done
