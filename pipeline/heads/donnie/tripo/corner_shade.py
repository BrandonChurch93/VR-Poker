"""corner_shade.py: named rows of the head's skin that the seat meets inside the open mouth are shaded as the mouth's inside (numpy, PIL).

    python3 corner_shade.py --glb TIER.glb --out OUT.glb --rows 2845[,..] [--inside 0.008,0.003,0.003] [--not-drawn] [--report x.json]
    python3 corner_shade.py --glb TIER.glb --out OUT.glb --rows 2918,2919,2920 --ride 2867:555,2868:515,2869:641,6494:6493,6528:6529
                            [--inside 0.008,0.003,0.003] [--normal partner|x,y,z] [--report x.json]

WHY (MEASURED with mouth_map.py on the rough head of 900b8e93, the laugh from the seat): at the mouth's far corner one triangle of the skin
(row 2845, 1.2 mm2 at rest, on its own piece of the unwrapping, its three points used by no other row) is pulled to 39 mm2 by the laugh and
stands inside the opening facing the seat; the still draws it pale (57 px, 222,123,101) against the black of the hollow.
WHAT IT DOES: COLOR_0 of the named rows' points goes to --inside (a linear colour) over the picture's own colour at the point, as
mouth_dark.py shades the lining. It stops if a point of a named row is used by a row that is not named, so no other triangle's colour moves.
No place, normal, shape, triangle or texel is changed.
--not-drawn (instead of the colour): every point of the named rows goes to the place of the rows' first point and takes its moves in every
shape, so the rows have no area in any face and nothing of them is drawn; what stood behind them (the mouth's own inside) is met instead.
MEASURED why: with the colour at 0.0005 the game's skin shader still draws the row at a middle of 52,39,28 (a term it adds that the colour
does not scale). Rows, points, marks and counts stay as they were; only points that no other row uses are moved.
--ride OWN:PARTNER,.. (B1511 (1), the open edges the rows left when they were not drawn; the mouth's builder MEASURED background through
that opening at viseme_aa): the rows are DRAWN AGAIN. Each named point of the rows (a point no other row uses) takes the place at rest
and the move in every shape of its partner, a point of the skin around the opening, so the rows fill the opening edge to edge in every
face; its colour goes to --inside over the picture's colour as above. --normal partner (the default) gives it the partner's normal and
the partner's normal moves; --normal x,y,z gives every named point that one normal in the head's frame (made unit) and no move of it in
any shape. No other point, no row, no mark, no count and no texel is changed.
--lit OWN[,OWN] (with --ride): these named points of the rows keep the picture's own colour (COLOR_0 of 1,1,1) instead of --inside, so the
row runs from the picture's paint at those points to the inside's colour at the others (the corner's point lit, the lips' points dark:
the paint of the corner fades into the opening instead of ending at an edge).
"""
import argparse, hashlib, io, json, os
import numpy as np
from PIL import Image
import glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--rows', required=True)
ap.add_argument('--inside', default='0.008,0.003,0.003'); ap.add_argument('--not-drawn', action='store_true'); ap.add_argument('--ride'); ap.add_argument('--normal', default='partner'); ap.add_argument('--lit'); ap.add_argument('--report'); a = ap.parse_args()
J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); T = np.asarray(m['T']).reshape(-1, 3); P = np.asarray(m['P'], np.float64) * 1000.0; UV = np.asarray(m['UV'], np.float64); C = np.asarray(m['C'], np.float64).copy()
rows = sorted(int(v) for v in a.rows.split(',')); pts = np.unique(T[rows]); users = np.nonzero(np.isin(T, pts).any(1))[0]
if set(users.tolist()) - set(rows): raise SystemExit(f'points of the named rows are used by rows not named: {sorted(set(users.tolist()) - set(rows))}')
mat = J['materials'][[p_ for me in J['meshes'] if me['name'] == 'head' for p_ in me['primitives']][0]['material']]; im = J['images'][J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']]
bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); px = np.asarray(Image.open(io.BytesIO(B[o:o + bv['byteLength']])).convert('RGB'), np.float64) / 255.0
pic = np.where(px <= 0.04045, px / 12.92, ((px + 0.055) / 1.055) ** 2.4)
tex = pic[np.clip((UV[pts, 1] * pic.shape[0]).astype(int), 0, pic.shape[0] - 1), np.clip((UV[pts, 0] * pic.shape[1]).astype(int), 0, pic.shape[1] - 1)]
inside = np.array(a.inside.split(','), float); before = C[pts, :3].copy(); m2 = dict(m); moved = 0.0
if a.not_drawn:
    Pm = np.asarray(m['P']).copy(); S = np.asarray(m['S']).copy(); SN = None if m.get('SN') is None else np.asarray(m['SN']).copy(); N = np.asarray(m['N']).copy(); k0 = int(T[rows[0], 0])
    moved = float(np.linalg.norm((Pm[pts] - Pm[k0]).astype(np.float64), axis=1).max() * 1000.0); Pm[pts] = Pm[k0]; S[:, pts] = S[:, k0][:, None]; N[pts] = N[k0]
    if SN is not None: SN[:, pts] = SN[:, k0][:, None]; m2['SN'] = SN
    m2['P'] = Pm; m2['S'] = S; m2['N'] = N
elif a.ride:
    ride = {int(x.split(':')[0]): int(x.split(':')[1]) for x in a.ride.split(',')}
    if sorted(ride) != [int(v) for v in pts]: raise SystemExit(f'--ride must name every point of the rows and no other: {[int(v) for v in pts]}')
    if set(ride.values()) & set(int(v) for v in pts): raise SystemExit('a partner is a point of the named rows')
    Pm = np.asarray(m['P']).copy(); S = np.asarray(m['S']).copy(); SN = None if m.get('SN') is None else np.asarray(m['SN']).copy(); N = np.asarray(m['N']).copy()
    own = np.array(sorted(ride)); par = np.array([ride[k] for k in own]); moved = float(np.linalg.norm((Pm[par] - Pm[own]).astype(np.float64), axis=1).max() * 1000.0)
    Pm[own] = Pm[par]; S[:, own] = S[:, par]
    if a.normal == 'partner':
        N[own] = N[par]
        if SN is not None: SN[:, own] = SN[:, par]
    else:
        nv = np.array(a.normal.split(','), float); N[own] = (nv / np.linalg.norm(nv)).astype(N.dtype)
        if SN is not None: SN[:, own] = 0
    if SN is not None: m2['SN'] = SN
    m2['P'] = Pm; m2['S'] = S; m2['N'] = N; P = Pm.astype(np.float64) * 1000.0
    C[pts, :3] = np.clip(inside / np.maximum(tex, 1e-4), 0.0, 1.0)
    if a.lit:
        lit = [int(v) for v in a.lit.split(',')]
        if set(lit) - set(int(v) for v in pts): raise SystemExit('--lit names a point that is not of the rows')
        C[lit, :3] = 1.0
    m2['C'] = C.astype(np.asarray(m['C']).dtype)
else:
    C[pts, :3] = np.clip(inside / np.maximum(tex, 1e-4), 0.0, 1.0); m2['C'] = C.astype(np.asarray(m['C']).dtype)
area = np.linalg.norm(np.cross(P[T[rows, 1]] - P[T[rows, 0]], P[T[rows, 2]] - P[T[rows, 0]]), axis=1) / 2
J, B = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J, B); b = open(a.out, 'rb').read()
rep = dict(tool='corner_shade.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), rows=rows, points=[int(v) for v in pts], restAreaMm2=[round(float(v), 2) for v in area],
           insideLinear=a.inside, picturesColourAtThePointsLinear=[[round(float(v), 4) for v in r] for r in tex], colourBefore=[[round(float(v), 4) for v in r] for r in before], colourAfter=[[round(float(v), 4) for v in r] for r in C[pts, :3]],
           drawnAgainRidingOn=a.ride, pointsThatKeepThePicturesColour=a.lit, normal=a.normal if a.ride else None, placesNormalsShapesTrianglesTexels=('the named rows\' points take their partners\' places and moves; nothing else' if a.ride else 'unchanged') if not a.not_drawn else 'the named rows\' points stand at one place and move as one; nothing else', notDrawn=bool(a.not_drawn), furthestAPointWentAtRestMm=round(moved, 2), bytes=len(b), sha256=hashlib.sha256(b).hexdigest())
print(json.dumps(rep))
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
