#!/bin/bash
# The reads of a built head folder: the four cigar reads, the stretch table, the pass-through table. A work file (head_builder_ten);
# written anew from the folder's four scripts because the eighth's out/work/h8/reads.sh is not in the repo.
#   bash pipeline/blender/look/trials/reads.sh <folder with sal-head.film.glb, sal-head.rough.glb, record.json>  > <folder>/reads.txt
. pipeline/blender/look/trials/mixes.sh
F68="eyeWideLeft=0.345,eyeWideRight=0.345,mouthSmileLeft=0.188,mouthSmileRight=0.137,mouthFrownLeft=0.318,mouthFrownRight=0.318,mouthShrugLower=0.071,mouthUpperUpLeft=0.043,mouthUpperUpRight=0.02,browInnerUp=0.612,browOuterUpLeft=0.529,browOuterUpRight=0.529,cheekSquintLeft=0.169,cheekSquintRight=0.169,viseme_U=0.996"
D=$1; MX=(--mix=f68:$F68 --mix=faceC:$C --mix=smile:$X --mix=cheek1:$W --mix=rest:$R --mix=scowl:$S)
echo "== cigar_hold"; python3 pipeline/blender/look/cigar_hold.py $D/sal-head.film.glb $D/sal-head.rough.glb "${MX[@]}" 2>&1
echo "== held_end"; python3 pipeline/blender/look/held_end.py $D/sal-head.film.glb "${MX[@]}" 2>&1; python3 pipeline/blender/look/held_end.py $D/sal-head.rough.glb "${MX[@]}" 2>&1
echo "== cigar_inside"; python3 pipeline/blender/look/cigar_inside.py $D/sal-head.film.glb "${MX[@]}" 2>&1; python3 pipeline/blender/look/cigar_inside.py $D/sal-head.rough.glb "${MX[@]}" 2>&1
echo "== end_seen"; python3 pipeline/blender/look/end_seen.py $D/sal-head.film.glb $D/sal-head.rough.glb "${MX[@]}" 2>&1
echo "== stretch (record.json)"; python3 - $D <<'P'
import json, sys
r = json.load(open(sys.argv[1] + '/record.json'))
for k in ('stretch', 'stretch_mixes', 'through'):
    print('-- ' + k)
    for row in r[k]: print(json.dumps(row, sort_keys=True))
print('-- through_notes'); print(json.dumps(r['through_notes'], sort_keys=True))
P
