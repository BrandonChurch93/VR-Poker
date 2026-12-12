#!/usr/bin/env python3
"""named_shapes_alone_at_every_weight_donnies_line_files_hold_for_them_off_by_point_on_two_files.py (second builder; Dec 11, after the OW read): read only.

    python3 -B named_shapes_alone_at_every_weight_donnies_line_files_hold_for_them_off_by_point_on_two_files.py --root TREE --a A.glb --b B.glb --json TIER.json
        --shapes S1,S2[,..] [--box=-45,-110,45,-70] [--from-height 0.5] --out O.json

A NEW FILE; no reader of mine is changed. Its lines down to the least height are those of my the_trials_own_further_off_point_frames_on_
points_of_full_triangles_by_row_over_every_frame_of_donnies_line_files.py (7a3c05206), copied; the surface's own normal, "off", the 0.05
mm of move and the least height are as there. It takes NO weight of my choosing: it reads every frame of Donnie's line files, keeps the
bytes the --shapes hold in it (jawOpen, if named, times the page's speech scale), and for each DIFFERENT set of those bytes that the
files hold lays the --shapes ALONE at those weights (every other shape left at 0). For each such set it says the frames that hold it and,
over the skin points of --box that it moves, twice (all of them; those of --from-height mm least height and over): points moved, over 10
degrees off on A, on B, further off on B by over 10, of those the ones where A stood at 10 or under (the trial's own), further off on A
by over 10, the greatest off on A and on B. It also says the same sums weighted by the frames. It says nothing of a frame as a whole
(the other shapes of the frame are NOT laid), nothing of a px, and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, sys
from collections import Counter
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True)
ap.add_argument('--json', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--ends', action='append', default=[])
ap.add_argument('--from-height', type=float, default=0.5); ap.add_argument('--shapes', required=True); ap.add_argument('--out', required=True)
g = ap.parse_args()
if not g.ends: g.ends = ['-40,-100,-20,-78', '20,-100,40,-78']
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
def boxmask(spec):
    x0, y0, x1, y1 = [float(v) for v in spec.split(',')]; return (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
inbox = boxmask(g.box); inends = np.zeros(len(P0), bool)
for e in g.ends: inends |= boxmask(e)
inends &= inbox
_, wp = np.unique(np.round(P0 / 1e-6).astype(np.int64), axis=0, return_inverse=True); wp = wp.ravel()
_a, _b, _c = mm[TS[:, 0]], mm[TS[:, 1]], mm[TS[:, 2]]; _ar = np.linalg.norm(np.cross(_b - _a, _c - _a), axis=1) / 2
_sd = np.maximum(np.maximum(np.linalg.norm(_b - _a, axis=1), np.linalg.norm(_c - _b, axis=1)), np.linalg.norm(_a - _c, axis=1))
_h = np.where(_sd > 0, 2 * _ar / np.maximum(_sd, 1e-30), 0.0); hmin = np.full(wp.max() + 1, np.inf)
for _k in range(3): np.minimum.at(hmin, wp[TS[:, _k]], _h)
h = hmin[wp]
full = skin & inbox & (h >= g.from_height)
SH = g.shapes.split(',')
for s in SH: assert s in A['dP'], 'no such shape: ' + s
def lay(sh):
    P1 = P0.copy(); da = np.zeros_like(N0); db = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * A['dP'][s]
        if s in A['dN']: da += w * A['dN'][s]
        if s in B['dN']: db += w * B['dN'][s]
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    res = {}
    for name, mask in (('allSkinPointsOfTheBox', moved), ('pointsOfFullTriangles', moved & full)):
        ix = np.where(mask)[0]
        if not len(ix): res[name] = dict(pointsMoved=0, over10OnA=0, over10OnB=0, furtherOffOnB=0, theTrialsOwn=0, furtherOffOnA=0, greatestOffOnADeg=0.0, greatestOffOnBDeg=0.0); continue
        with np.errstate(invalid='ignore'):
            sa = N0[ix] + da[ix]; sa /= np.linalg.norm(sa, axis=1, keepdims=True); sb = N0[ix] + db[ix]; sb /= np.linalg.norm(sb, axis=1, keepdims=True)
        oa = ang(sa, wanted[ix]); ob = ang(sb, wanted[ix]); d = ob - oa
        res[name] = dict(pointsMoved=int(len(ix)), over10OnA=int((oa > 10).sum()), over10OnB=int((ob > 10).sum()), furtherOffOnB=int((d > 10).sum()), theTrialsOwn=int(((d > 10) & (oa <= 10)).sum()),
                         furtherOffOnA=int((d < -10).sum()), greatestOffOnADeg=round(float(np.nanmax(oa)), 1), greatestOffOnBDeg=round(float(np.nanmax(ob)), 1))
    return res
sets = Counter(); files = 0; frames = 0
for f in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f) == 'index.json': continue
    d = json.load(open(f))
    if d.get('man') != 'Donnie' or d.get('kind') != 'line': continue
    files += 1; n = d['frames']; cu = {}
    for k in SH:
        c = d['curves'].get(k, 0); cu[k] = [int(c)] * n if isinstance(c, (int, float)) else list(base64.b64decode(c))
    for i in range(n): sets[tuple(cu[k][i] for k in SH)] += 1; frames += 1
rows = []
for key in sorted(sets):
    r = lay([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in zip(SH, key) if b])
    rows.append(dict(bytes=dict(zip(SH, key)), weights={k: round(b / 255 * (scale if k == 'jawOpen' else 1.0), 3) for k, b in zip(SH, key)}, framesThatHoldIt=sets[key], **r))
COLS = ('pointsMoved', 'over10OnA', 'over10OnB', 'furtherOffOnB', 'theTrialsOwn', 'furtherOffOnA')
summed = {name: {c: int(sum(r['framesThatHoldIt'] * r[name][c] for r in rows)) for c in COLS} for name in ('allSkinPointsOfTheBox', 'pointsOfFullTriangles')}
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), root=g.root,
           a=dict(file=os.path.basename(g.a), sha256=A['sha']), b=dict(file=os.path.basename(g.b), sha256=B['sha']), boxMm=[float(v) for v in g.box.split(',')],
           fromHeightMm=g.from_height, jawScale=scale, shapesLaidAlone=SH, lineFilesRead=files, framesRead=frames, differentSetsOfBytes=len(rows),
           skinPointsOfTheBox=int((skin & inbox).sum()), pointsOfFullTriangles=int(full.sum()), summedOverTheFramesThatHoldEachSet=summed, sets=rows,
           notLaid='every other shape of the frame; beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', frames, 'sets', len(rows))
