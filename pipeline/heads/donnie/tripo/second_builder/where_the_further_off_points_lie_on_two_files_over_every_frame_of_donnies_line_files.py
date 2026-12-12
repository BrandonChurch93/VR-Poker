#!/usr/bin/env python3
"""where_the_further_off_points_lie_on_two_files_over_every_frame_of_donnies_line_files.py (second builder; Dec 11, after B6635): read only.

    python3 -B where_the_further_off_points_lie_on_two_files_over_every_frame_of_donnies_line_files.py --root TREE --a A.glb --b B.glb --json TIER.json
        [--box=-45,-110,45,-70] [--ends=-40,-100,-20,-78 --ends=20,-100,40,-78] --out O.json

A NEW FILE: my off_by_point_on_two_files_over_every_frame_of_donnies_line_files.py (294905121) is not changed; its frames, its faces and
its arithmetic (the first builder's of shape_normals.py, copied) are taken as they stand there. What is new: the tallies are kept BY POINT
of --box, not by frame: for each skin point of the box, in how many frames the face moves it (0.05 mm or more), in how many it reads over
10 degrees off on A and on B, over 90 degrees off on A and on B, and further off on B than on A by over 10 degrees. A frame is counted
each time it stands in a file (a face met twice is done once and counted twice). --ends are boxes in mm (x0,y0,x1,y1) whose share is
said. NOT applied: beat floor, caps, eases, rest's adds: the files' frames, not what the page draws. It changes nothing; says nothing of a px."""
import argparse, base64, glob, hashlib, json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True)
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
A = load(g.a); B = load(g.b)
assert A['names'] == B['names'] and np.array_equal(A['P0'], B['P0']) and np.array_equal(A['TS'], B['TS']) and np.array_equal(A['N0'], B['N0']), 'not the same points'
for s in A['names']: assert np.array_equal(A['dP'][s], B['dP'][s]), 'not the same shapes'
P0 = A['P0']; N0 = A['N0']; TS = A['TS']; skin = A['skin']; n0 = glbedit.normals(P0, TS); mm = P0 * 1000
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
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/where_the_further_off_points_lie_on_two_files_over_every_frame_of_donnies_line_files.py', root=g.root,
           a=dict(file=os.path.basename(g.a), sha256=A['sha']), b=dict(file=os.path.basename(g.b), sha256=B['sha']), boxMm=[x0, y0, x1, y1], endsMm=g.ends, jawScale=scale,
           lineFilesRead=files, framesRead=frames, differentFaces=len(count), framesThatMoveTheBox=moving, curvesNamedThatAreNoShapeOfTheFile=sorted(unknown),
           skinPointsOfTheBox=NB, skinPointsOfTheBoxInTheEnds=int(inend.sum()),
           byColumn={k: part(acc[q]) for q, k in enumerate(COLS)},
           the20PointsWithMostFramesFurtherOffOnB=[pt(j) for j in order],
           notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', frames, 'faces', len(count), 'that move the box', moving, 'points', NB, 'in the ends', int(inend.sum()))
