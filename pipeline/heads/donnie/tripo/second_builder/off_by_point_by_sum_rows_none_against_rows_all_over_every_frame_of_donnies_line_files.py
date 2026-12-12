#!/usr/bin/env python3
"""off_by_point_by_sum_rows_none_against_rows_all_over_every_frame_of_donnies_line_files.py (second builder; Dec 11, after B6635):
A READER BY SUM, read only. NO head file is made; the only file written is its own record (--out).

    python3 -B off_by_point_by_sum_rows_none_against_rows_all_over_every_frame_of_donnies_line_files.py --root TREE --head A.glb --json TIER.json
        [--box=-45,-110,45,-70] [--check ID:FRAME ..] --out O.json

My off_by_point_on_two_files_over_every_frame_of_donnies_line_files.py (294905121), its lines copied, with ONE difference: there is one
file, whose shapes carry POSITION alone, and B is that same file with, IN MEMORY, a row on EVERY shape, made as my
shaded_normal_under_a_face_if_named_shapes_carried_rows_by_sum_no_file_made.py (45b5fd76c) makes it: for a skin point whose surface
that shape alone at weight 1 turns by over 5 degrees, the row is (stored turned by the smallest turn that takes the surface's own
normal at rest onto its normal under that shape alone) less stored; every other point's row is 0. A is the file as it stands (rows
none). The page's rule is kept: shaded = stored + the sum over the frame's shapes of weight x row, made one long. NOT applied: the
page's other rules on a spoken frame. These are the files' frames, not what the page draws. It is a sum, not a draw: it says nothing
of a px, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True)
ap.add_argument('--json', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--check', action='append', default=[]); ap.add_argument('--out', required=True)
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
def cells(sh):
    P1 = P0.copy(); da = np.zeros_like(N0); db = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * A['dP'][s]
        if s in A['dN']: da += w * A['dN'][s]
        if s in B['dN']: db += w * B['dN'][s]
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    if not sel.any(): return (0,) * 9
    with np.errstate(invalid='ignore'):
        sa = N0 + da; sa /= np.linalg.norm(sa, axis=1, keepdims=True); sb = N0 + db; sb /= np.linalg.norm(sb, axis=1, keepdims=True)
    oa = ang(sa[sel], wanted[sel]); ob = ang(sb[sel], wanted[sel]); d = ob - oa
    return (int(sel.sum()), int((oa > 10).sum()), int((ob > 10).sum()), int((d > 10).sum()), int((d > 20).sum()), round(float(oa.max()), 1), round(float(ob.max()), 1), int((oa > 90).sum()), int((ob > 90).sum()))
KEYS = ('pointsOfTheBoxTheFrameMoves', 'over10OnA', 'over10OnB', 'furtherOffOnBByOver10Deg', 'furtherOffOnBByOver20Deg', 'largestOffOnA', 'largestOffOnB', 'over90OnA', 'over90OnB')
cache = {}; rows = []; files = 0; unknown = set(); checks = {}
want = {c for c in g.check}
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
        key = tuple((k, v[i]) for k, v in cu.items() if v[i])
        if key not in cache: cache[key] = cells([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key])
        r = cache[key]; rows.append((d['id'], i) + r)
        if '%s:%d' % (d['id'], i) in want: checks['%s:%d' % (d['id'], i)] = dict(zip(KEYS, r))
R = [r for r in rows if r[2] > 0]; N = len(R)
cnt = lambda fn: int(sum(1 for r in R if fn(r)))
top = lambda fn, k=10: [dict(id=r[0], frame=r[1], **dict(zip(KEYS, r[2:]))) for r in sorted(R, key=fn, reverse=True)[:k]]
byfile = {}
for r in R:
    if r[5] >= 15: byfile[r[0]] = byfile.get(r[0], 0) + 1
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/off_by_point_by_sum_rows_none_against_rows_all_over_every_frame_of_donnies_line_files.py', root=g.root,
           firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', head=dict(file=os.path.basename(g.head), sha256=A['sha']),
           a='rows none: the file as it stands', b='a row on every shape, in memory', shapesGivenARowInMemory=len(rowsOf), rowsGivenInMemory=int(sum(rowsOf.values())), boxMm=[x0, y0, x1, y1], jawScale=scale,
           lineFilesRead=files, framesRead=len(rows), differentFaces=len(cache), framesThatMoveTheBox=N, curvesNamedThatAreNoShapeOfTheFile=sorted(unknown),
           framesWhereBReadsMoreOver10ThanA=cnt(lambda r: r[4] > r[3]), framesWhereBReadsFewerOver10ThanA=cnt(lambda r: r[4] < r[3]), framesWhereTheTwoCountsOver10AreEqual=cnt(lambda r: r[4] == r[3]),
           framesWith1OrMorePointsFurtherOffOnBByOver10Deg=cnt(lambda r: r[5] >= 1), framesWith15OrMore=cnt(lambda r: r[5] >= 15), framesWith50OrMore=cnt(lambda r: r[5] >= 50), framesWith80OrMore=cnt(lambda r: r[5] >= 80),
           framesWith15OrMoreFurtherOffOnBByOver20Deg=cnt(lambda r: r[6] >= 15),
           framesWhereBsLargestIsOverAsByMoreThan10Deg=cnt(lambda r: r[8] > r[7] + 10), framesWhereAsLargestIsOverBsByMoreThan10Deg=cnt(lambda r: r[7] > r[8] + 10),
           framesWhereMorePointsReadOver90OnBThanOnA=cnt(lambda r: r[10] > r[9]), framesWhereMorePointsReadOver90OnAThanOnB=cnt(lambda r: r[9] > r[10]),
           framesWithAPointOver90OnA=cnt(lambda r: r[9] > 0), framesWithAPointOver90OnB=cnt(lambda r: r[10] > 0),
           sumOfOver10OnAOverTheFrames=int(sum(r[3] for r in R)), sumOfOver10OnBOverTheFrames=int(sum(r[4] for r in R)),
           greatestFurtherOffOnBByOver10DegInAFrame=max((r[5] for r in R), default=0), filesWithAFrameOf15OrMore=len(byfile),
           the10FramesWithMostPointsFurtherOffOnBByOver10Deg=top(lambda r: r[5]), the10FramesWhereBsCountOver10IsMostOverAs=top(lambda r: r[4] - r[3]),
           checks=checks, notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', len(rows), 'faces', len(cache), 'that move the box', N)
