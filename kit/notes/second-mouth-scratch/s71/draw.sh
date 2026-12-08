#!/bin/bash
# SCRATCH draw.sh (B3349): the sheet's 8 stills by the page's own draw in /tmp/wtJ at the head's builder's tip dcc8bd3f (the landing's tree), each rough head file laid in by the page's route:
# mb = 93f15389 (the join's fit on rough 6387c977), mc = b1bfea91 (my tip's fit on the same rough); the laugh's peak and the widest speech shape (viseme_aa 1, jawOpen 0.749, as sheet s56), close and from the seat
until [ -s /tmp/s69/afterN.done ]; do sleep 3; done
cd /tmp/wtJ; rm -f /tmp/s71/done; git checkout -q -- . ; git checkout -q --detach dcc8bd3f3682826fb705f28d061205213bf2a47e || { echo CHECKOUTFAIL > /tmp/s71/done; exit 1; }
echo "tree $(git rev-parse HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s71/draw.log
L=$(cat /tmp/hd/shapes.json); A='{"viseme_aa":1,"jawOpen":0.749}'
for fov in 26.3 70; do for kind in mb mc; do for face in laugh aaWidest; do
  [ $face = laugh ] && { N=laughPeakA62f; S=$L; } || { N=aaWidest; S=$A; }
  xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier rough --head /tmp/hd/$kind.rough.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $fov --drawer gl --port 4611 --out /tmp/s71/st/${kind}_rough_${face}_$fov.png --face $N --shapes "$S" 2>&1 | tail -1 | cut -c1-160 >> /tmp/s71/draw.log
  echo "$kind rough $face $fov $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s71/draw.log
done; done; done
git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DRAWN wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s71/done
