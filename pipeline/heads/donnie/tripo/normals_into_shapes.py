#!/usr/bin/env python3
"""normals_into_shapes.py: gives each shape of the draw `head` a NORMAL beside its POSITION, so the page turns a point's normal with the skin the shape moves (numpy).

    python3 normals_into_shapes.py --head IN.glb --out OUT.glb [--over 5] [--part 1] [--json TIER.json] [--report r.json]

WHAT IT WRITES: for every shape of `head`, a sparse NORMAL accessor (float, VEC3, the same count as the points) added to that shape's
target; nothing else in the file is touched: no point, no rest normal, no POSITION of a shape, no picture, no other draw. The bytes are
added after the file's own.
A SHAPE'S NORMAL AT A POINT (the number the page adds to the rest normal at weight 1):
    the rest normal, turned by the smallest turn that takes the surface's own normal at rest onto the surface's own normal with that one
    shape laid at weight 1, less the rest normal. With --part P that turn's angle is taken times P about the same axis (0.5: half the
    turn, B2394 (2)); which points get a row does not change with P (--over is asked of the whole turn).
The surface's own normal is the area-weighted mean of the skin triangles round every point standing at that place (glbedit.normals; the
skin triangles are those that own texels, TIER.json's fit.linings.trianglesThatOwnTexels or --json: the linings folded into the mouth are
left out). A row is kept for a skin point the shape moves whose surface the shape turns by more than --over degrees; a shape with no such
point keeps one row of zeros (a sparse accessor needs one). At rest (every weight 0) no normal changes: Brandon's normals stand (B1442).
--shapes A,B,..     only these shapes get rows; every other shape points at ONE accessor that holds one row of zeros (glTF wants the
                    same entries in every target of a draw). --shapes open: the shapes that part the lips, which are the shapes that at
                    weight 1 take two points of the lips' touching line (below) --parts mm or more further apart than at rest.
--near-lips R0,R1   rows only for the skin points within R1 mm (at rest) of where the two lips touch at rest: the points of the skin in
                    --lips-box (x0,y0,z0,x1,y1,z1 mm) that have another within --touch mm whose stored normal opposes theirs (dot under
                    -0.3; open_normals.py's rule). The turn is whole within R0 mm and falls to none at R1 (smoothstep), so no step in
                    the light stands at the edge. The mouth's corners lie on that line's ends.
Without those two the file written is what this tool wrote before them.
WHAT IT DOES NOT DO: it does not make two shapes laid together right (the page adds the two shapes' numbers; shape_normals.py reads what
that leaves under a face).
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--over', type=float, default=5.0); ap.add_argument('--part', type=float, default=1.0); ap.add_argument('--json', default=''); ap.add_argument('--report', default=''); ap.add_argument('--shapes', default=''); ap.add_argument('--parts', type=float, default=1.0); ap.add_argument('--near-lips', default=''); ap.add_argument('--touch', type=float, default=1.5); ap.add_argument('--lips-box', default='-45,-100,5,45,-80,45'); a = ap.parse_args()
J, B = glbio.load(a.head); B = bytearray(B[:J['buffers'][0]['byteLength']]); mi, pr = glbio.mesh(J, B, 'head'); names = J['meshes'][mi]['extras']['targetNames']
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
tj = a.json or a.head[:-4] + '.json'; own = json.load(open(tj))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]; skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
n0 = glbedit.normals(P0, TS); rows = {}; assert len(P0) < 65536
def view(data, align):
    B.extend(b'\x00' * ((-len(B)) % align)); J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=len(data))); B.extend(data); return len(J['bufferViews']) - 1
wt = np.ones(len(P0)); near = None; pairs = []
if a.near_lips or a.shapes == 'open':
    from scipy.spatial import cKDTree
    lb = np.array(a.lips_box.split(','), float); Pm = P0 * 1000; Nu = N0 / np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12)
    cand = np.nonzero(skin & ((Pm >= lb[:3]) & (Pm <= lb[3:])).all(1))[0]; tr = cKDTree(Pm[cand]); touch = np.zeros(len(P0), bool)
    for i_, js in zip(cand, tr.query_ball_point(Pm[cand], a.touch)):
        for j_ in cand[js]:
            if Nu[i_] @ Nu[j_] < -0.3: touch[i_] = True; touch[j_] = True; pairs.append((i_, j_))
    tp = np.nonzero(touch)[0]; pairs = np.array(pairs); assert len(tp), 'no point where the lips touch'
    near = dict(touchMm=a.touch, lipsBox=a.lips_box, pointsWhereTheLipsTouch=int(len(tp)), theirBoxMm=[np.round(Pm[tp].min(0), 1).tolist(), np.round(Pm[tp].max(0), 1).tolist()])
    if a.near_lips:
        r0, r1 = [float(x) for x in a.near_lips.split(',')]; dist = cKDTree(Pm[tp]).query(Pm)[0]; x = np.clip((r1 - dist) / (r1 - r0), 0, 1); wt = x * x * (3 - 2 * x)
        near.update(fullWithinMm=r0, noneBeyondMm=r1, skinPointsWithin=int((skin & (wt > 0)).sum()))
which = None; parting = {}
if a.shapes == 'open':
    for i, t in enumerate(pr['targets']):
        d = glbio.acc(J, B, t['POSITION']).astype(float) * 1000; parting[names[i]] = round(float((np.linalg.norm(Pm[pairs[:, 0]] + d[pairs[:, 0]] - Pm[pairs[:, 1]] - d[pairs[:, 1]], axis=1) - np.linalg.norm(Pm[pairs[:, 0]] - Pm[pairs[:, 1]], axis=1)).max()), 2)
    which = [n for n in names if parting[n] >= a.parts]
elif a.shapes: which = a.shapes.split(','); assert all(n in names for n in which), 'a shape named is not in the file'
zero = None
for i, t in enumerate(pr['targets']):
    if which is not None and names[i] not in which:
        assert 'NORMAL' not in t, 'the shapes carry a NORMAL already'
        if zero is None:
            vi = view(np.array([0], '<u2').tobytes(), 2); vv = view(np.zeros((1, 3), '<f4').tobytes(), 4)
            J['accessors'].append(dict(componentType=5126, count=len(P0), type='VEC3', sparse=dict(count=1, indices=dict(bufferView=vi, componentType=5123), values=dict(bufferView=vv)))); zero = len(J['accessors']) - 1
        t['NORMAL'] = zero; rows[names[i]] = 0; continue
    assert 'NORMAL' not in t, 'the shapes carry a NORMAL already'
    d = glbio.acc(J, B, t['POSITION']).astype(float); n1 = glbedit.normals(P0 + d, TS); c = np.clip((n0 * n1).sum(1, keepdims=True), -1, 1); ax = np.cross(n0, n1); s = np.linalg.norm(ax, axis=1, keepdims=True); k = ax / np.maximum(s, 1e-12)
    turn = np.degrees(np.arccos(c[:, 0])); th = np.arctan2(s, c) * a.part * wt[:, None]; cp, sp = np.cos(th), np.sin(th)
    want = N0 * cp + np.cross(k, N0) * sp + k * (k * N0).sum(1, keepdims=True) * (1 - cp)
    keep = np.nonzero(skin & (wt > 0) & (np.linalg.norm(d, axis=1) > 0) & (turn > a.over) & (s[:, 0] > 1e-9))[0]; val = (want - N0)[keep].astype('<f4')
    if not len(keep): keep = np.array([0]); val = np.zeros((1, 3), '<f4')
    vi = view(keep.astype('<u2').tobytes(), 2); vv = view(val.tobytes(), 4)
    J['accessors'].append(dict(componentType=5126, count=len(P0), type='VEC3', sparse=dict(count=int(len(keep)), indices=dict(bufferView=vi, componentType=5123), values=dict(bufferView=vv))))
    t['NORMAL'] = len(J['accessors']) - 1; rows[names[i]] = int(len(val)) if val.any() else 0
glbio.save(a.out, J, B)
rep = {'tool': 'pipeline/heads/donnie/tripo/normals_into_shapes.py', 'in': os.path.basename(a.head), 'inSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(),
       'bytesIn': os.path.getsize(a.head), 'bytesOut': os.path.getsize(a.out), 'overDeg': a.over, 'partOfTheTurn': a.part, 'shapes': len(names), 'rowsInAll': int(sum(rows.values())), 'rowsAShape': rows}
if which is not None: rep.update(shapesGivenRows=which, shapesWithRows=int(sum(1 for n in which if rows[n])), partsMm=a.parts if a.shapes == 'open' else None, mostAShapePartsTheLipsMm=parting or None)
if near: rep['nearLips'] = near
rep['bytesAdded'] = rep['bytesOut'] - rep['bytesIn']; rep['pointsOfTheDraw'] = int(len(P0)); rep['skinPoints'] = int(skin.sum())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k not in ('rowsAShape', 'mostAShapePartsTheLipsMm')}))
