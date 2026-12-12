#!/usr/bin/env python3
"""where_the_further_off_points_lie_by_sum_rows_none_against_rows_all_over_every_frame_of_donnies_line_files.py (second builder; Dec 11, after B6672): read only.
A SUM IN MEMORY; no head file is made.

    python3 -B where_the_further_off_points_lie_by_sum_rows_none_against_rows_all_over_every_frame_of_donnies_line_files.py --root TREE --head H.glb --json TIER.json
        [--box=-45,-110,45,-70] [--ends=-40,-100,-20,-78 --ends=20,-100,40,-78] --out O.json

A NEW FILE: neither my where_the_further_off_points_lie_on_two_files_..._.py (461053ec3) nor my off_by_point_by_sum_rows_none_against_rows_all_
over_every_frame_..._.py (daa173229) is changed. From the first it takes the tallies BY POINT of --box; from the second it takes B: a row for
every shape of H made in memory as there (the wanted normal under the shape alone at weight 1, less the rest normal, on skin points the shape
moves and whose surface turns over 5 degrees). A is H as it stands (its shapes must carry POSITION alone). The frames, the faces and the
arithmetic (the first builder's of shape_normals.py, copied) are as in both. NOT applied: beat floor, caps, eases, rest's adds: the files'
frames, not what the page draws. It is a sum, not a draw: it says nothing of a px, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True)
ap.add_argument('--json', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--ends', action='append', default=[]); ap.add_argument('--out', required=True)
g = ap.parse_args()
m = re.search(r'const DONNIE_SPEECH_JAW_SCALE = ([0-9.]+);', open(os.path.join(g.root, 'src/faces/face.ts')).read())
if not m: raise SystemExit('DONNIE_SPEECH_JAW_SCALE not found in src/faces/face.ts')
scale = float(m.group(1))
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def load(head):
    J, B = glbio.load(head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
    P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float)
    T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
    own = json.load(open(g.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
    skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
    N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12)
    dP = {}; dN = {}
    for i, s in enumerate(names):
        t = pr['targets'][i]; dP[s] = glbio.acc(J, B, t['POSITION']).astype(float)
        if 'NORMAL' in t: dN[s] = glbio.acc(J, B, t['NORMAL']).astype(float)
    return dict(sha=hashlib.sha256(open(head, 'rb').read()).hexdigest(), names=names, P0=P0, N0=N0, TS=TS, skin=skin, dP=dP, dN=dN)
A = load(g.head); assert not A['dN'], 'this sum is for a file whose shapes carry POSITION alone'
P0 = A['P0']; N0 = A['N0']; TS = A['TS']; skin = A['skin']; n0 = glbedit.normals(P0, TS); mm = P0 * 1000
def wanted_under(P1):
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    w = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    return np.where(s_ < 1e-9, N0, w), n1
B = dict(dN={}); rowsOf = {}
for s in A['names']:
    d = A['dP'][s]
    if not np.abs(d).max() > 0: continue
    ws, ns = wanted_under(P0 + d); keep = skin & (np.linalg.norm(d, axis=1) > 1e-9) & (ang(n0, ns) > 5)
    B['dN'][s] = np.where(keep[:, None], ws - N0, 0.0); rowsOf[s] = int(keep.sum())
x0, y0, x1, y1 = [float(v) for v in g.box.split(',')]; inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
idx = np.where(inbox & skin)[0]; NB = len(idx)
inend = np.zeros(NB, bool)
for e in g.ends:
    a0, b0, a1, b1 = [float(v) for v in e.split(',')]; inend |= (mm[idx, 0] >= a0) & (mm[idx, 0] <= a1) & (mm[idx, 1] >= b0) & (mm[idx, 1] <= b1)
def cells(sh):
    P1 = P0.copy(); da = np.zeros_like(N0); db = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * A['dP'][s]
        if s in A['dN']: da += w * A['dN'][s]
        if s in B['dN']: db += w * B['dN'][s]
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    sel = (np.linalg.norm(P1[idx] - P0[idx], axis=1) * 1000 >= 0.05)
    with np.errstate(invalid='ignore'):
        sa = N0[idx] + da[idx]; sa /= np.linalg.norm(sa, axis=1, keepdims=True); sb = N0[idx] + db[idx]; sb /= np.linalg.norm(sb, axis=1, keepdims=True)
    oa = ang(sa, wanted[idx]); ob = ang(sb, wanted[idx]); d = ob - oa
    return np.stack([sel, sel & (oa > 10), sel & (ob > 10), sel & (oa > 90), sel & (ob > 90), sel & (d > 10), sel & (d < -10)]).astype(np.int64)
COLS = ('framesThatMoveIt', 'framesOver10OnA', 'framesOver10OnB', 'framesOver90OnA', 'framesOver90OnB', 'framesFurtherOffOnBByOver10Deg', 'framesFurtherOffOnAByOver10Deg')
count = {}; files = 0; frames = 0; unknown = set()
for f in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f) == 'index.json': continue
    d = json.load(open(f))
    if d.get('man') != 'Donnie' or d.get('kind') != 'line': continue
    files += 1; n = d['frames']; cu = {}
    for k, c in d['curves'].items():
        if k.startswith('eyeLook'): continue
        if k not in A['dP']: unknown.add(k); continue
        cu[k] = [int(c)] * n if isinstance(c, (int, float)) else list(base64.b64decode(c))
    for i in range(n):
        key = tuple((k, v[i]) for k, v in cu.items() if v[i]); count[key] = count.get(key, 0) + 1; frames += 1
acc = np.zeros((len(COLS), NB), np.int64); moving = 0
for key, c in count.items():
    r = cells([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key]); acc += c * r
    if r[0].any(): moving += c
def part(row):
    t = int(row.sum()); e = int(row[inend].sum())
    o = np.sort(row)[::-1]; cs = np.cumsum(o); half = int(np.searchsorted(cs, t / 2.0) + 1) if t else 0
    return dict(pointFrames=t, inTheEnds=e, inTheEndsIn100=round(100.0 * e / t, 1) if t else None, pointsWithOneOrMore=int((row > 0).sum()),
                pointsOfTheEndsWithOneOrMore=int((row[inend] > 0).sum()), fewestPointsThatHoldHalf=half, mostFramesAtOnePoint=int(row.max()))
order = np.argsort(-acc[5], kind='stable')[:20]
pt = lambda j: dict(point=int(idx[j]), xMm=round(float(mm[idx[j], 0]), 1), yMm=round(float(mm[idx[j], 1]), 1), zMm=round(float(mm[idx[j], 2]), 1), inAnEnd=bool(inend[j]), **{k: int(acc[q, j]) for q, k in enumerate(COLS)})
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/where_the_further_off_points_lie_by_sum_rows_none_against_rows_all_over_every_frame_of_donnies_line_files.py', root=g.root,
           firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', head=dict(file=os.path.basename(g.head), sha256=A['sha']), a='rows none: the file as it stands', b='a row on every shape, in memory',
           shapesGivenARowInMemory=len(rowsOf), rowsGivenInMemory=int(sum(rowsOf.values())), boxMm=[x0, y0, x1, y1], endsMm=g.ends, jawScale=scale,
           lineFilesRead=files, framesRead=frames, differentFaces=len(count), framesThatMoveTheBox=moving, curvesNamedThatAreNoShapeOfTheFile=sorted(unknown),
           skinPointsOfTheBox=NB, skinPointsOfTheBoxInTheEnds=int(inend.sum()),
           byColumn={k: part(acc[q]) for q, k in enumerate(COLS)},
           the20PointsWithMostFramesFurtherOffOnB=[pt(j) for j in order],
           notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', frames, 'faces', len(count), 'that move the box', moving, 'points', NB, 'in the ends', int(inend.sum()))
