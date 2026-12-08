#!/bin/bash
# trial_g_film_recipe.sh OUTDIR : writes trial g of film's head (a TRIAL on a COPY under OUTDIR, never a head file of the repo) by
# committed tools alone: trial f (trial_f_film_recipe.sh), then mouth_dark.py on a box round each mouth corner so the head's own lining
# there goes dark from the lip's loop on (--keep 0 --dark 0.3 mm along the lining; B2966: the readers of sheet m86 name ragged red-brown
# flecks down the lip's edge at both corners of trial f, read by red_px_at_the_lips_edge_by_parts.py as the lining's first rows, which
# carry the lip's paint). It changes COLOR_0 of points that no skin row uses and nothing else. It names nothing to anyone.
set -e; D=$(cd "$(dirname "$0")" && pwd); O=${1:?an out folder, not in the repo}; mkdir -p "$O"; bash "$D/trial_f_film_recipe.sh" "$O" > "$O/f.steps.txt"; cd "$D"
rm -f "$O"/{a,d,e,h2b,c}.film.glb "$O"/{a,d,e,h2b,c}.film.json; cp donnie-head.film.json "$O/g0.film.json"; cp donnie-head.film.json "$O/g.film.json"
python3 -B mouth_dark.py --glb "$O/f.film.glb" --own 18675 --box=-42,-100,5,-20,-82,30 --inside 0.008,0.003,0.003 --keep 0 --dark 0.3 --out "$O/g0.film.glb" --report "$O/g0.report.json" > /dev/null
python3 -B mouth_dark.py --glb "$O/g0.film.glb" --own 18675 --box=20,-100,5,42,-82,30 --inside 0.008,0.003,0.003 --keep 0 --dark 0.3 --out "$O/g.film.glb" --report "$O/g.report.json" > /dev/null
rm -rf __pycache__ "$O/g0.film.glb" "$O/g0.film.json"; for k in f g; do echo "$k $(sha256sum "$O/$k.film.glb" | cut -c1-64) $(stat -c %s "$O/$k.film.glb") B"; done
