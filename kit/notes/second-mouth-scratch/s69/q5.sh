#!/bin/bash
rm -f /tmp/s69/q5.done
mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/; bash /tmp/slit/pgmany2.sh pm1 pm2; rm -rf /tmp/lay
rm -f /tmp/s67/done; bash /tmp/s67/draw.sh "26.3 70" pm1:rough pm2:rough
for n in pm1 pm2; do echo -n "$n "; python3 /tmp/slit/edge.py /tmp/s67/st/${n}_rough_laugh_26.3.png 642 443 962 661 90 88 70 240 114 | tail -1 | cut -c1-250; python3 /tmp/s67/run2.py /tmp/s67/st/${n}_rough_laugh_26.3.png 642 443 962 661 88 70 240 114 45; python3 /tmp/slit/page2.py /tmp/s67/st/${n}_rough_laugh_26.3.png | cut -c32-200; done > /tmp/s69/q5.out
bash /tmp/don/gate_scratch.sh /tmp/hd/pm1.rough.glb pm1
bash /tmp/don/gate_scratch.sh /tmp/hd/pm2.rough.glb pm2
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q5.done
