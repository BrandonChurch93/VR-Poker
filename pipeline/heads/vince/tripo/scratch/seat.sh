#!/usr/bin/env bash
# seat.sh <variant folder with vince-head.{film,rough}.glb> <out folder>: both tiers one after the other
set -e
V="$1"; O="$2"; mkdir -p "$O/rough" "$O/film"; cd /tmp/vh/join
FACES='{"rest": {"shapes": {}}, "toSal": {"shapes": {}, "turnTo": "sal"}, "toPlayer": {"shapes": {}, "turnTo": "player"}}'
for t in rough film; do
  cp "$V/vince-head.rough.glb" public/assets/men/vince-head.rough.glb; cp "$V/vince-head.film.glb" public/assets/men/vince-head.film.glb
  node src/world/bench/holes.mjs --tier $t --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out "$O/$t" --faces "$FACES" > "$O/$t.log" 2>&1
done
