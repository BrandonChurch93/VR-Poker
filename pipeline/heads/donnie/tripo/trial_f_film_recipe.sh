#!/bin/bash
# trial_f_film_recipe.sh OUTDIR : writes trial f of film's head (a TRIAL on a COPY under OUTDIR, never a head file of the repo) from the
# landed film by committed tools alone, step by step, and says each step's sha256. B2957 (4). It names nothing to anyone.
# Steps: (a) the lining keeps behind the skin beside it in viseme_aa and jawOpen at the image-right corner; (d) the corner's loop points
# onto a line at the widest speech; (e) one nudge at point 1607; (h2b) the far corner's blend in mouthSmileRight; (c) loop point 2034
# onto the line 1981-2107 at the laugh in mouthSmileLeft; (f) the lining's first ring takes the loop's move in the laugh's mouth shapes.
set -e; D=$(cd "$(dirname "$0")" && pwd); O=${1:?an out folder, not in the repo}; mkdir -p "$O"; cd "$D"
LAUGH="jawOpen=0.6,mouthSmileLeft=1.0,mouthSmileRight=1.0,cheekSquintLeft=0.75,cheekSquintRight=0.75,mouthLowerDownLeft=1.0,mouthLowerDownRight=1.0,mouthUpperUpLeft=0.25,mouthUpperUpRight=0.25,browOuterUpLeft=0.34,browOuterUpRight=0.38,browInnerUp=0.36"
for k in a d e h2b c f; do cp donnie-head.film.json "$O/$k.film.json"; done
python3 -B lining_keeps_behind_the_skin_beside_it.py --glb donnie-head.film.glb --json donnie-head.film.json --shapes viseme_aa,jawOpen --box-mm=-26,-8,-92,-88,22,31 --forward-mm 0.5 --out "$O/a.film.glb" --report "$O/a.report.json" > /dev/null
python3 -B corner_points_onto_a_line.py --glb "$O/a.film.glb" --shape viseme_aa --mix viseme_aa=1,jawOpen=0.749 --line 2918,2105 --points "2720:0.2;2588:0.4;2464,2222,2401,8154,2342:0.6;2157:0.8" --blend-mm 4 --out "$O/d.film.glb" --report "$O/d.report.json" > /dev/null
python3 -B corner_points_onto_a_line.py --glb "$O/d.film.glb" --shape viseme_aa --mix viseme_aa=1,jawOpen=0.749 --nudge "1607:-0.745,-0.021,0.262:3" --out "$O/e.film.glb" --report "$O/e.report.json" > /dev/null
python3 -B corner_moves_blend.py --glb "$O/e.film.glb" --shapes mouthSmileRight --zones=-35.7,-89.6,15.8:6:2111 --out "$O/h2b.film.glb" --report "$O/h2b.report.json" > /dev/null
python3 -B corner_points_onto_a_line.py --glb "$O/h2b.film.glb" --shape mouthSmileLeft --mix "$LAUGH" --line 1981,2107 --points "2034:0.3" --out "$O/c.film.glb" --report "$O/c.report.json" > /dev/null
python3 -B lining_ring_takes_the_loops_move.py --glb "$O/c.film.glb" --shapes jawOpen,mouthSmileLeft,mouthSmileRight,mouthLowerDownLeft,mouthLowerDownRight,mouthUpperUpLeft,mouthUpperUpRight --ring "9231:1758,1841,1844;9243:1841;9281:1757,1841;9282:1697,1757,1838;9303:8547,8550;9295:8548,8549;9537:1981,2034,2107;9553:2034;9595:1897,2034;9596:1829,1897,1974;9601:1974" --out "$O/f.film.glb" --report "$O/f.report.json" > /dev/null
rm -rf __pycache__; for k in a d e h2b c f; do echo "$k $(sha256sum "$O/$k.film.glb" | cut -c1-64) $(stat -c %s "$O/$k.film.glb") B"; done
