#!/usr/bin/env python3
"""the_trials_own_further_off_point_frames_on_points_of_full_triangles_by_row_over_every_frame_of_donnies_line_files.py (second builder; Dec 11, after B6704): read only.

    python3 -B the_trials_own_further_off_point_frames_on_points_of_full_triangles_by_row_over_every_frame_of_donnies_line_files.py --root TREE --a A.glb --b B.glb --json TIER.json
        [--box=-45,-110,45,-70] [--ends=-40,-100,-20,-78 --ends=20,-100,40,-78] [--from-height 0.5] --out O.json

A NEW FILE; no reader of mine is changed. Its lines down to the bands are those of my further_off_point_frames_by_the_least_height_of_
the_triangles_round_the_place_over_every_frame_of_donnies_line_files.py (8605c6cb6), copied;
the frames, the weights, the surface's own normal, "off", the 0.05 mm of move and the least height are as there. It reads ONLY
the skin points of --box whose least height is --from-height mm or over. A point-frame is THE TRIAL'S OWN when B's off is over A's by
more than 10 degrees and A's off is 10 or under. It says, for the whole box, for his right half (x under 0) and his left half (x over
0): the point-frames moved, those further off on B, the trial's own; for each shape of B that carries a NORMAL row: the frames it is on
(of those in which a point that is read moves),
the trial's own in those frames, and the trial's own there WITH THAT ONE ROW LEFT OUT of B's sum (the difference is what the row
carries); the trial's own inside the --ends; the ten points that hold most, and how many points hold any; the five worst by degrees.
NOT applied: the page's other rules on a spoken frame. It changes nothing, says nothing of a px and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, sys
from collections import Counter
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True)
ap.add_argument('--json', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--ends', action='append', default=[])
ap.add_argument('--from-height', type=float, default=0.5); ap.add_argument('--out', required=True)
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
full = skin & inbox & (h >= g.from_height); right = full & (mm[:, 0] < 0); left = full & (mm[:, 0] > 0)
ROWS = [s for s in A['names'] if s in B['dN']]
PARTS = dict(wholeBox=full, hisRightHalfXUnder0=right, hisLeftHalfXOver0=left)
tot = {p: dict(pointFramesMoved=0, furtherOffOnB=0, theTrialsOwn=0, theTrialsOwnInTheEnds=0) for p in PARTS}
by = {p: {s: dict(framesItIsOn=0, theTrialsOwnInThoseFrames=0, theTrialsOwnThereWithItsRowLeftOut=0) for s in ROWS} for p in PARTS}
perpoint = np.zeros(len(P0), np.int64); worst = []
def lay(sh, mult, where):
    P1 = P0.copy(); da = np.zeros_like(N0); db = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * A['dP'][s]
        if s in A['dN']: da += w * A['dN'][s]
        if s in B['dN']: db += w * B['dN'][s]
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    moved = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    if not moved.any(): return 0
    ix = np.where(moved & full)[0]
    if not len(ix): return 1
    def off(dn):
        with np.errstate(invalid='ignore'):
            v = N0[ix] + dn[ix]; v /= np.linalg.norm(v, axis=1, keepdims=True)
        return ang(v, wanted[ix])
    oa = off(da); ob = off(db); own = (ob - oa > 10) & (oa <= 10); fur = ob - oa > 10
    perpoint[ix[own]] += mult
    if own.any():
        k = int(np.argmax(np.where(own, ob - oa, -1))); worst.append((round(float(ob[k] - oa[k]), 1), where[0], where[1], int(ix[k]), round(float(oa[k]), 1), round(float(ob[k]), 1), sh))
        worst.sort(key=lambda r: -r[0]); del worst[5:]
    left_out = {}
    for s, w in sh:
        if s in B['dN']:
            o2 = off(db - w * B['dN'][s]); left_out[s] = (o2 - oa > 10) & (oa <= 10)
    for p, mask in PARTS.items():
        m_ = mask[ix]; t = tot[p]
        t['pointFramesMoved'] += mult * int(m_.sum()); t['furtherOffOnB'] += mult * int((fur & m_).sum()); t['theTrialsOwn'] += mult * int((own & m_).sum())
        t['theTrialsOwnInTheEnds'] += mult * int((own & m_ & inends[ix]).sum())
        for s, lo_ in left_out.items():
            b_ = by[p][s]; b_['framesItIsOn'] += mult; b_['theTrialsOwnInThoseFrames'] += mult * int((own & m_).sum()); b_['theTrialsOwnThereWithItsRowLeftOut'] += mult * int((lo_ & m_).sum())
    return 1
faces = Counter(); first = {}; files = 0; frames = 0; unknown = set()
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
        key = tuple((k, v[i]) for k, v in cu.items() if v[i]); faces[key] += 1; frames += 1; first.setdefault(key, (d['id'], i))
moving = 0
for key, mult in faces.items():
    moving += mult * lay([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key], mult, first[key])
for p in PARTS:
    for s in ROWS: by[p][s]['carriedByItsRow'] = by[p][s]['theTrialsOwnInThoseFrames'] - by[p][s]['theTrialsOwnThereWithItsRowLeftOut']
order = np.argsort(-perpoint)[:10]
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), root=g.root,
           a=dict(file=os.path.basename(g.a), sha256=A['sha']), b=dict(file=os.path.basename(g.b), sha256=B['sha']), boxMm=[float(v) for v in g.box.split(',')], endsMm=g.ends,
           fromHeightMm=g.from_height, jawScale=scale, lineFilesRead=files, framesRead=frames, differentFaces=len(faces), framesThatMoveTheBox=moving,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), shapesOfBThatCarryARow=ROWS,
           skinPointsRead={p: int(m_.sum()) for p, m_ in PARTS.items()}, totals=tot, byShapeThatCarriesARow=by,
           pointsThatHoldAnyOfTheTrialsOwn=int((perpoint > 0).sum()),
           theTenPointsThatHoldMost=[dict(point=int(i), xMm=round(float(mm[i, 0]), 1), yMm=round(float(mm[i, 1]), 1), zMm=round(float(mm[i, 2]), 1), leastHeightMm=round(float(h[i]), 4),
                                          inAnEnd=bool(inends[i]), theTrialsOwnPointFrames=int(perpoint[i])) for i in order if perpoint[i] > 0],
           theFiveWorstByDegreesOneFromAFace=[dict(furtherByDeg=r[0], id=r[1], frame=r[2], point=r[3], xMm=round(float(mm[r[3], 0]), 1), yMm=round(float(mm[r[3], 1]), 1), offOnADeg=r[4], offOnBDeg=r[5],
                                               shapesOfTheFrame={k: round(w, 3) for k, w in r[6]}) for r in worst],
           notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', frames, 'faces', len(faces), 'that move the box', moving)
