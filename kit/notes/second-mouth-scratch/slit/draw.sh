#!/bin/bash
# SCRATCH: B3030, the laugh's peak, the half kinds (rough d0c7b45e, film b48f5f03) and film's whole bow (1b7ec78f), close 26.3 and from the seat at 70, in /tmp/wtJ at 0d91cf4e as s59 to s62 were drawn.
cd /tmp/wtJ; rm -f /tmp/slit/done; git checkout -q --detach 0d91cf4e4 || { echo WRONGTREE > /tmp/slit/done; exit 1; }
echo "tree $(git rev-parse HEAD) stray $(git status --short | wc -l)" > /tmp/slit/draw.log; L=$(cat /tmp/hd/shapes.json)
for hk in sl_colour:rough sl_normal:rough sl_colour_normal:rough; do h=${hk%%:*}; t=${hk##*:}; for fov in 26.3; do o=/tmp/slit/st/${h}_${t}_laugh_${fov}.png
  xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier $t --head /tmp/hd/$h.$t.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $fov --drawer gl --port 4611 --out $o --face laughPeakA62f --shapes "$L" 2>&1 | tail -1 | cut -c1-160 >> /tmp/slit/draw.log
  echo "$h $t $fov $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/slit/draw.log; done; done
git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "DRAWN wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/slit/done
