#!/bin/bash
# SCRATCH q27.sh (B3368): whose draw the black px under his chin are: the page's still at ac1222c5 on the tree's rough and film heads, every draw not of his head flat in its own colour
C=ac1222c5748d2cf1084e1977d3fd47c7f3989143; rm -f /tmp/s69/q27b.done; cd /tmp/wtJ; git checkout -q --detach $C || exit 1
mkdir -p /tmp/slit/who2; L=$(cat /tmp/hd/shapes.json)
for t in rough film; do cp public/assets/men/donnie-head.$t.glb /tmp/slit/who2/tree_$t.glb
  xvfb-run -a node /tmp/hd/ring_still_who2.mjs --root /tmp/wtJ --tier $t --head /tmp/slit/who2/tree_$t.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out /tmp/slit/who2/tree_$t.png --face laughPeakA62f --shapes "$L" 2>&1 | tail -2 | cut -c1-300; done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "WDONE wtJ $(git rev-parse --short=9 HEAD) stray $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s69/q27b.done
