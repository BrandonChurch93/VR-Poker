#!/usr/bin/env bash
# still.sh <outdir> <head name in /tmp/hd> <tier> rest|laugh : one of c30's stills (Donnie's head's builder's command), in /tmp/wtJ as it is checked out
set -euo pipefail
S=$(cat /tmp/hd/shapes.json); extra=(); [ "$4" = laugh ] && extra=(--face laughPeakA62f --shapes "$S")
cd /tmp/wtJ; xvfb-run -a node /tmp/hd/ring_still_wire.mjs --root /tmp/wtJ --tier $3 --head /tmp/hd/$2.$3.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 3200,1800 --fov 26.3 --wire 3 --drawer gl --port 4611 --out $1/$2_$3_$4_wire2x.png "${extra[@]}" 2>&1 | tail -1 | cut -c1-120
