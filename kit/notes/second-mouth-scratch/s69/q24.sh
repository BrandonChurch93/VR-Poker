#!/bin/bash
# SCRATCH q24.sh (waits for afterN.done): the clone's test (the taper row added) laid over ac1222c5: (1) tsc; (2) the page's rows on rough for the notches' trials n1 n2 n3;
# (3) the page's rows on both tiers of the tree's pair -> /tmp/slit/pg_R.log; (4) the parts' pictures beside the lit stills for the band's masks (ring_still_parts.mjs, a scratch copy of ring_still_j.mjs)
C=ac1222c5748d2cf1084e1977d3fd47c7f3989143
until [ -s /tmp/s69/afterN.done ]; do sleep 5; done
rm -f /tmp/s69/q24.done; exec > /tmp/s69/q24.out 2>&1
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free mem $(free -m | awk 'NR==2{print $7}') MB disk $(df -m /tmp | awk 'NR==2{print $4}') MB"
mkdir -p /tmp/lay/tests; cp /home/user/workspace/vr-poker/tests/world.donnie.mouthpage.test.ts /tmp/lay/tests/
# (1) tsc
cd /tmp/wtJ && git checkout -q --detach $C && git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/lay/tests/world.donnie.mouthpage.test.ts tests/; npx tsc --noEmit > /tmp/s69/q24.tsc 2>&1; echo "tsc exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')"
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l)"
# (2) the notches' trials on rough
for n in n1 n2 n3; do ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/$n.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_${n}R.log tests/world.donnie.mouthpage -t rough; echo "$n $(cat /tmp/slit/pg_${n}R.log.done)"; done
# (3) the tree's pair, both tiers
ENVV="" bash /tmp/don/oneb.sh $C /tmp/slit/pg_R.log tests/world.donnie.mouthpage; echo "tree $(cat /tmp/slit/pg_R.log.done)"
rm -rf /tmp/lay
# (4) the parts' pictures
cd /tmp/wtJ && git checkout -q --detach $C && git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
mkdir -p /tmp/slit/pt; L=$(cat /tmp/hd/shapes.json)
for hk in tree:rough:/tmp/wtJ/public/assets/men/donnie-head.rough.glb tree:film:/tmp/wtJ/public/assets/men/donnie-head.film.glb mb:rough:/tmp/mb/public/assets/men/donnie-head.rough.glb; do h=${hk%%:*}; r=${hk#*:}; t=${r%%:*}; f=${r#*:}; o=/tmp/slit/pt/${h}_${t}.png
  cp $f /tmp/slit/pt/${h}_${t}.glb
  xvfb-run -a node /tmp/hd/ring_still_parts.mjs --root /tmp/wtJ --tier $t --head /tmp/slit/pt/${h}_${t}.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out $o --face laughPeakA62f --shapes "$L" 2>&1 | tail -2 | cut -c1-200
  echo "$h $t $(sha256sum /tmp/slit/pt/${h}_${t}.glb | cut -c1-12) $(ls /tmp/slit/pt/${h}_${t}*.png | wc -l) pictures $(TZ=America/Boise date '+%-I:%M:%S %p')"; done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l)"
echo QDONE $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s69/q24.done
