#!/usr/bin/env bash
# still_face.sh <outdir> <head name in /tmp/hd> <tier> <face name> <shapes json>: still.sh's own command from the seat with another face's shapes
set -euo pipefail
cd /tmp/wtJ; xvfb-run -a node /tmp/hd/ring_still.mjs --root /tmp/wtJ --tier $3 --head /tmp/hd/$2.$3.glb --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov 26.3 --drawer gl --port 4611 --out $1/$2_$3_$4.png --face $4 --shapes "$5" 2>&1 | tail -1 | cut -c1-120
