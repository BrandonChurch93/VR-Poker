#!/usr/bin/env python3
"""further_off_point_frames_by_the_least_height_of_the_triangles_round_the_place_over_every_frame_of_donnies_line_files.py (second builder; Dec 11, after B6685): read only.

    python3 -B further_off_point_frames_by_the_least_height_of_the_triangles_round_the_place_over_every_frame_of_donnies_line_files.py --root TREE --a A.glb --b B.glb --json TIER.json
        [--box=-45,-110,45,-70] [--ends=-40,-100,-20,-78 --ends=20,-100,40,-78] [--bands 0.05,0.2,0.5,1] --out O.json

A NEW FILE; no reader of mine is changed. The frames, the weights, the surface's own normal, "off" and the 0.05 mm of move are as in my
off_by_point_on_two_files_over_every_frame_with_the_points_on_low_triangles_left_out.py (bc24d8e71); NO point is left out here. Each skin
point of --box is set in a BAND by the least height (mm, at rest: twice the area over the longest side) of any skin triangle round its
place (places rounded to 1e-6 of the file's unit, as glbedit.normals rounds them). For each band, over the whole box and over the --ends
together, it sums over every frame of Donnie's line files: point-frames moved; over 10 degrees off on A, on B; FURTHER OFF on B (B's off
over A's by more than 10), and of those the ones where A's off was 10 or under; further off on A (A's over B's by more than 10); over 90
on A, on B. NOT applied: the page's other rules on a spoken frame. It changes nothing, says nothing of a px and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, sys
from collections import Counter
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True)
ap.add_argument('--json', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--ends', action='append', default=[])
ap.add_argument('--bands', default='0.05,0.2,0.5,1'); ap.add_argument('--out', required=True)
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
COLS = ('pointFramesMoved', 'over10OnA', 'over10OnB', 'furtherOffOnB', 'furtherOffOnBWhereAWasAt10OrUnder', 'furtherOffOnA', 'over90OnA', 'over90OnB')
acc = {c: np.zeros(len(P0), np.int64) for c in COLS}
def lay(sh, mult):
    P1 = P0.copy(); da = np.zeros_like(N0); db = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * A['dP'][s]
        if s in A['dN']: da += w * A['dN'][s]
        if s in B['dN']: db += w * B['dN'][s]
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    if not sel.any(): return 0
    ix = np.where(sel)[0]
    with np.errstate(invalid='ignore'):
        sa = N0 + da; sa /= np.linalg.norm(sa, axis=1, keepdims=True); sb = N0 + db; sb /= np.linalg.norm(sb, axis=1, keepdims=True)
    oa = ang(sa[ix], wanted[ix]); ob = ang(sb[ix], wanted[ix]); d = ob - oa
    acc['pointFramesMoved'][ix] += mult; acc['over10OnA'][ix[oa > 10]] += mult; acc['over10OnB'][ix[ob > 10]] += mult
    acc['furtherOffOnB'][ix[d > 10]] += mult; acc['furtherOffOnBWhereAWasAt10OrUnder'][ix[(d > 10) & (oa <= 10)]] += mult
    acc['furtherOffOnA'][ix[d < -10]] += mult; acc['over90OnA'][ix[oa > 90]] += mult; acc['over90OnB'][ix[ob > 90]] += mult
    return 1
faces = Counter(); files = 0; frames = 0; unknown = set()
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
        faces[tuple((k, v[i]) for k, v in cu.items() if v[i])] += 1; frames += 1
moving = 0
for key, mult in faces.items():
    moving += mult * lay([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key], mult)
edges = [float(v) for v in g.bands.split(',')]; lo = [0.0] + edges; hi = edges + [float('inf')]
def row(mask): return dict(skinPoints=int(mask.sum()), **{c: int(acc[c][mask].sum()) for c in COLS})
bands = []
for a_, b_ in zip(lo, hi):
    inb = skin & inbox & (h >= a_) & (h < b_)
    bands.append(dict(leastHeightFromMm=a_, leastHeightUnderMm=(None if b_ == float('inf') else b_), wholeBox=row(inb), theEndsTogether=row(inb & inends)))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), root=g.root,
           a=dict(file=os.path.basename(g.a), sha256=A['sha']), b=dict(file=os.path.basename(g.b), sha256=B['sha']), boxMm=[float(v) for v in g.box.split(',')], endsMm=g.ends,
           jawScale=scale, lineFilesRead=files, framesRead=frames, differentFaces=len(faces), framesThatMoveTheBox=moving, curvesNamedThatAreNoShapeOfTheFile=sorted(unknown),
           bandsByLeastHeightMm=bands, allBands=dict(wholeBox=row(skin & inbox), theEndsTogether=row(skin & inbox & inends)),
           notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', frames, 'faces', len(faces), 'that move the box', moving)
