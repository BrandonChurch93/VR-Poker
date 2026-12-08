#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# dfold.sh <tag>: folds at rest, laugh, aaWidest on the trial pair
cd /home/user/workspace/VR-Poker; T=$1; mkdir -p /tmp/don/f$T
for t in film rough; do
  cp /tmp/don/out/donnie-head.$t.glb /tmp/don/f$T/rest.$t.glb
  for f in laugh aaWidest; do python3 pipeline/mouth/bake.py --man donnie --glb /tmp/don/out/donnie-head.$t.glb --face $f --out /tmp/don/f$T/$f.$t.glb >/dev/null 2>&1 & done
done; wait
python3 /tmp/mi/folds.py /tmp/don/f$T/rest.film.glb /tmp/don/f$T/laugh.film.glb /tmp/don/f$T/aaWidest.film.glb /tmp/don/f$T/rest.rough.glb /tmp/don/f$T/laugh.rough.glb /tmp/don/f$T/aaWidest.rough.glb
