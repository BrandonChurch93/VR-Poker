#!/usr/bin/env python3
"""points_shade_in_place.py: named points of the head's skin take the colour of the mouth's inside, IN PLACE (numpy, PIL).

    python3 points_shade_in_place.py --glb TIER.glb --points 6511,6529,2863 --only-rows 3900,3901,3902,3903 --out OUT.glb [--inside 0.008,0.003,0.003] [--report r.json]

WHAT IT DOES: COLOR_0 of the named points goes to --inside (a linear colour) over the picture's own colour at the point's texel, the
same rule corner_shade.py and mouth_dark.py shade by. It writes those values into the file's own COLOR_0 accessor, in place: the file
keeps its length, its points, its rows and every other byte (corner_shade.py writes the draw again through glbedit, which does not
carry the hair's _FLOW rows of rough; this does not touch them).
It STOPS unless every row that uses a named point is one of --only-rows, so no row that is not named there changes colour.
No place, normal, shape, triangle, texel or other draw is changed. The report says each point's colour before and after, the picture's
colour at it, the rows that use it, and each of those rows' area at rest in mm2.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--points', required=True); ap.add_argument('--only-rows', required=True); ap.add_argument('--out', required=True)
ap.add_argument('--inside', default='0.008,0.003,0.003'); ap.add_argument('--report'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); pts = [int(v) for v in a.points.split(',')]; may = {int(v) for v in a.only_rows.split(',')}
J, B = glbio.load(a.glb); mi, pr = glbio.mesh(J, B, 'head'); at = pr['attributes']; ca = J['accessors'][at['COLOR_0']]; assert ca.get('normalized') and ca['componentType'] == 5123 and 'sparse' not in ca, 'COLOR_0 is not the 16-bit form'
P = glbio.acc(J, B, at['POSITION']).astype(np.float64); UV = glbio.acc(J, B, at['TEXCOORD_0']).astype(np.float64); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(np.int64); C = np.array(glbio.acc(J, B, at['COLOR_0'])).copy()
users = {p: [int(r) for r in np.nonzero((T == p).any(1))[0]] for p in pts}; other = sorted({r for v in users.values() for r in v} - may)
if other: raise SystemExit(f'named points are used by rows not in --only-rows: {other}')
mat = J['materials'][pr['material']]; im = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]; bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0)
px = np.asarray(Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB'), np.float64) / 255.0; pic = np.where(px <= 0.04045, px / 12.92, ((px + 0.055) / 1.055) ** 2.4)
tex = pic[np.clip((UV[pts, 1] * pic.shape[0]).astype(int), 0, pic.shape[0] - 1), np.clip((UV[pts, 0] * pic.shape[1]).astype(int), 0, pic.shape[1] - 1)]
inside = np.array(a.inside.split(','), float); before = C[pts, :3].astype(np.float64) / 65535.0; new = np.clip(inside / np.maximum(tex, 1e-4), 0.0, 1.0); C[pts, :3] = np.round(new * 65535.0).astype(C.dtype)
glbio.put(J, B, at['COLOR_0'], C); glbio.save(a.out, J, B); mm = 1000.0 if np.abs(P).max() < 5 else 1.0
area = lambda r: round(float(np.linalg.norm(np.cross(P[T[r, 1]] - P[T[r, 0]], P[T[r, 2]] - P[T[r, 0]])) / 2 * mm * mm), 3)
rep = dict(tool='pipeline/heads/donnie/tripo/points_shade_in_place.py', read=dict(sha256=sha(a.glb), bytes=os.path.getsize(a.glb)), wrote=dict(sha256=sha(a.out), bytes=os.path.getsize(a.out)), insideLinear=a.inside,
           points=[dict(point=p, atRestMm=[round(float(v) * mm, 2) for v in P[p]], colourBefore=[round(float(v), 4) for v in before[i]], colourAfter=[round(float(v), 4) for v in C[p, :3].astype(np.float64) / 65535.0],
                        picturesColourAtThePointLinear=[round(float(v), 4) for v in tex[i]], rowsThatUseIt=users[p]) for i, p in enumerate(pts)],
           rowsThatChangeColour={str(r): dict(points=T[r].tolist(), areaAtRestMm2=area(r)) for r in sorted({r for v in users.values() for r in v})}, pointsAdded=0, rowsAdded=0,
           nothingElse='no place, normal, shape, triangle, texel or other draw; glb_rows_diff.py is the check')
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: rep[k] for k in ('read', 'wrote', 'points', 'rowsThatChangeColour')})[:1800])
