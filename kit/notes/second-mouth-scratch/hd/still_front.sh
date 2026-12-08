#!/usr/bin/env bash
# still.sh <outdir> <head name in /tmp/hd> <tier> rest|laugh : the same state as still.sh (his look held on the seat) seen from in front of his head: the place is the aim plus 1.2208 m along donnie_head s own +Z in the room (-0.8601, 0.0042, 0.5100, read from the seat still s record)
set -euo pipefail
S=$(cat /tmp/hd/shapes.json); extra=(); [ "$4" = laugh ] && extra=(--face laughPeakA62f --shapes "$S")
cd /tmp/wtJ; xvfb-run -a node /tmp/hd/ring_still.mjs --root /tmp/wtJ --tier $3 --head /tmp/hd/$2.$3.glb --place -0.2230,1.2651,0.6226 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out $1/$2_$3_$4_front.png "${extra[@]}" 2>&1 | tail -1 | cut -c1-120
