#!/bin/bash
# SCRATCH q96.sh <commit>: the one trial of B3987 (3), kc (edgeBack at the two corners, film 10 mm beside m4's entry, rough 7 mm): (a) the far-frame rows on both tiers with kc's
# heads as the rows' trial, rough then film; (b) the page's rows of both tiers on kc; (c) 8 stills for the sheet at headShare 0.8 with the faces' two values laid (as s72, s79):
# the laugh's peak close from the seat (26.3) and from the seat at 70, film and rough, the landed pair (m4 film ac37fba3, rough bb3f2c36) and kc.
C=$1; rm -f /tmp/s75/q96.done; : > /tmp/s75/q96.prog; P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s75/q96.prog; }
rm -rf /tmp/lay
ENVV="DONNIE_FARDOTS_ROUGH=/tmp/hd/kc.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/fd_kc_rough.log tests/world.donnie.fardots -t "rough, tick"; P fd_rough
ENVV="DONNIE_FARDOTS_FILM=/tmp/hd/kc.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/fd_kc_film.log tests/world.donnie.fardots -t "film, tick"; P fd_film
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/kc.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/mp_kc_rough.log tests/world.donnie.mouthpage -t rough; P mp_rough
ENVV="DONNIE_MOUTHPAGE_FILM=/tmp/hd/kc.film.glb" bash /tmp/don/oneb.sh $C /tmp/slit/mp_kc_film.log tests/world.donnie.mouthpage -t film; P mp_film
mkdir -p /tmp/s80/st; cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
cp /tmp/lay08/config/showcase.json config/showcase.json
echo "tree $(git rev-parse HEAD) config: $(rg -o '"headShare"\s*:\s*[0-9.]+' config/showcase.json) differs: $(git status --short | tr '\n' ' ') $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s80/draw.log
L=$(cat /tmp/hd/shapes.json)
for tier in film rough; do for eye in seat26.3 seat70; do for kind in land kc; do
  case $eye in seat26.3) F=26.3;; seat70) F=70;; esac
  if [ $kind = land ]; then [ $tier = film ] && H=/tmp/hd/m4.film.glb || H=/tmp/hd/c2.rough.glb; else H=/tmp/hd/kc.$tier.glb; fi
  xvfb-run -a node /tmp/hd/ring_still_j.mjs --root /tmp/wtJ --tier $tier --head $H --place 0,1.25,0.898 --aim 0.827,1.26,0 --look 0,1.25,0.898 --px 1600,900 --fov $F --drawer gl --port 4611 --out /tmp/s80/st/${kind}_${tier}_laugh_$eye.png --face laughPeakA62f --shapes "$L" 2>&1 | tail -1 | cut -c1-160 >> /tmp/s80/draw.log
  echo "$kind $tier laugh $eye $(sha256sum $H | cut -c1-8) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s80/draw.log
done; done; done
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(TZ=America/Boise date '+%-I:%M:%S %p')" > /tmp/s75/q96.done
