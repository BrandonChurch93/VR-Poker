"""corner_shade.py: named rows of the head's skin that the seat meets inside the open mouth are shaded as the mouth's inside (numpy, PIL).

    python3 corner_shade.py --glb TIER.glb --out OUT.glb --rows 2845[,..] [--inside 0.008,0.003,0.003] [--report x.json]

WHY (MEASURED with mouth_map.py on the rough head of 900b8e93, the laugh from the seat): at the mouth's far corner one triangle of the skin
(row 2845, 1.2 mm2 at rest, on its own piece of the unwrapping, its three points used by no other row) is pulled to 39 mm2 by the laugh and
stands inside the opening facing the seat; the still draws it pale (57 px, 222,123,101) against the black of the hollow.
WHAT IT DOES: COLOR_0 of the named rows' points goes to --inside (a linear colour) over the picture's own colour at the point, as
mouth_dark.py shades the lining. It stops if a point of a named row is used by a row that is not named, so no other triangle's colour moves.
No place, normal, shape, triangle or texel is changed.
"""
import argparse, hashlib, io, json, os
import numpy as np
from PIL import Image
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--rows', required=True)
ap.add_argument('--inside', default='0.008,0.003,0.003'); ap.add_argument('--report'); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); T = np.asarray(m['T']).reshape(-1, 3); P = np.asarray(m['P'], np.float64) * 1000.0; UV = np.asarray(m['UV'], np.float64); C = np.asarray(m['C'], np.float64).copy()
rows = sorted(int(v) for v in a.rows.split(',')); pts = np.unique(T[rows]); users = np.nonzero(np.isin(T, pts).any(1))[0]
if set(users.tolist()) - set(rows): raise SystemExit(f'points of the named rows are used by rows not named: {sorted(set(users.tolist()) - set(rows))}')
mat = J['materials'][[p_ for me in J['meshes'] if me['name'] == 'head' for p_ in me['primitives']][0]['material']]; im = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); px = np.asarray(Image.open(io.BytesIO(B[o:o + bv['byteLength']])).convert('RGB'), np.float64) / 255.0
pic = np.where(px <= 0.04045, px / 12.92, ((px + 0.055) / 1.055) ** 2.4)
tex = pic[np.clip((UV[pts, 1] * pic.shape[0]).astype(int), 0, pic.shape[0] - 1), np.clip((UV[pts, 0] * pic.shape[1]).astype(int), 0, pic.shape[1] - 1)]
inside = np.array(a.inside.split(','), float); before = C[pts, :3].copy(); C[pts, :3] = np.clip(inside / np.maximum(tex, 1e-4), 0.0, 1.0)
area = np.linalg.norm(np.cross(P[T[rows, 1]] - P[T[rows, 0]], P[T[rows, 2]] - P[T[rows, 0]]), axis=1) / 2
m2 = dict(m); m2['C'] = C.astype(np.asarray(m['C']).dtype); J, B = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J, B); b = open(a.out, 'rb').read()
rep = dict(tool='corner_shade.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), rows=rows, points=[int(v) for v in pts], restAreaMm2=[round(float(v), 2) for v in area],
           insideLinear=a.inside, picturesColourAtThePointsLinear=[[round(float(v), 4) for v in r] for r in tex], colourBefore=[[round(float(v), 4) for v in r] for r in before], colourAfter=[[round(float(v), 4) for v in r] for r in C[pts, :3]],
           placesNormalsShapesTrianglesTexels='unchanged', bytes=len(b), sha256=hashlib.sha256(b).hexdigest())
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
