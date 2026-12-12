#!/usr/bin/env python3
"""the_ten_frames_with_most_further_off_of_those_with_the_smile_on_and_no_viseme_and_their_bytes.py (second builder; Dec 11, after B6729): read only.

    python3 -B the_ten_frames_with_most_further_off_of_those_with_the_smile_on_and_no_viseme_and_their_bytes.py --root TREE --a A.glb --b B.glb
        --json TIER.json [--leave-rows-out S1,S2..] [--box=-45,-110,45,-70] [--check ID:FRAME ..] --out O.json

A NEW FILE (Dec 11, after B6776); no reader of mine is changed. It is my shapes_that_stand_in_the_frames_with_the_smile_on_and_no_
viseme_over_every_frame.py (09663a45f) with ONE key added to its record, theTenFramesOfThoseWithMostFurtherOffOnB: the ten frames,
of those with the smile on and no viseme, that hold the most points further off on B by over 10 degrees, each with its line file, its
frame and the byte of every shape that stands in it (jawOpen's byte as the line file holds it, before the jaw's scale). Ties go by the
line file's id, then the frame. Every other line is that reader's, which was itself my shapes_that_stand_in_the_frames_where_the_
second_file_reads_more_over_10_over_every_frame.py (72cf6a1fd) with this added: over the frames that move the box where mouthSmileLeft or mouthSmileRight stands (byte over 0)
and no viseme stands: in how many frames each shape stands, told for all such frames, for those with 15 or more points further off on
B by over 10 degrees, for those with 1 to 14, and for those with none; the sum of such points; the line files of the frames with 15
or more. NOT applied: the page's other rules on a spoken frame. It changes nothing, says nothing of a px, supposes no cause and calls
nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True)
ap.add_argument('--json', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--check', action='append', default=[]); ap.add_argument('--leave-rows-out', default=''); ap.add_argument('--out', required=True)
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
_, wp = np.unique(np.round(P0 / 1e-6).astype(np.int64), axis=0, return_inverse=True); wp = wp.ravel()
_a, _b, _c = mm[TS[:, 0]], mm[TS[:, 1]], mm[TS[:, 2]]; _ar = np.linalg.norm(np.cross(_b - _a, _c - _a), axis=1) / 2
_sd = np.maximum(np.maximum(np.linalg.norm(_b - _a, axis=1), np.linalg.norm(_c - _b, axis=1)), np.linalg.norm(_a - _c, axis=1))
_h = np.where(_sd > 0, 2 * _ar / np.maximum(_sd, 1e-30), 0.0); hmin = np.full(wp.max() + 1, np.inf)
for _k in range(3): np.minimum.at(hmin, wp[TS[:, _k]], _h)
boxSkin = int((skin & inbox).sum()); OUT = [s for s in g.leave_rows_out.split(',') if s]
for s in OUT: assert s in B['dN'], 'B holds no NORMAL list for ' + s
def cells(sh):
    P1 = P0.copy(); da = np.zeros_like(N0); db = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * A['dP'][s]
        if s in A['dN']: da += w * A['dN'][s]
        if s in B['dN'] and s not in OUT: db += w * B['dN'][s]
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
        r = cache[key]; rows.append((d['id'], i) + r + (key,))
        if '%s:%d' % (d['id'], i) in want: checks['%s:%d' % (d['id'], i)] = dict(zip(KEYS, r))
R = [r for r in rows if r[2] > 0]; N = len(R)
cnt = lambda fn: int(sum(1 for r in R if fn(r)))
top = lambda fn, k=10: [dict(id=r[0], frame=r[1], **dict(zip(KEYS, r[2:]))) for r in sorted(R, key=fn, reverse=True)[:k]]
byfile = {}
for r in R:
    if r[5] >= 15: byfile[r[0]] = byfile.get(r[0], 0) + 1
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/the_ten_frames_with_most_further_off_of_those_with_the_smile_on_and_no_viseme_and_their_bytes.py', root=g.root,
           rowsOfBLeftOutOfItsSum=OUT, skinPointsOfTheBox=boxSkin,
           a=dict(file=os.path.basename(g.a), sha256=A['sha']), b=dict(file=os.path.basename(g.b), sha256=B['sha']), boxMm=[x0, y0, x1, y1], jawScale=scale,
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
SMILE = ('mouthSmileLeft', 'mouthSmileRight', 'cheekSquintLeft', 'cheekSquintRight')
def told(S):
    t = {}; kinds = dict(smileOrCheekSquintOnWithAVisemeOn=0, smileOrCheekSquintOnNoViseme=0, visemeOnNoSmileOrCheekSquint=0, neither=0); jaw = 0; jawSum = 0
    for r in S:
        names = [k for k, b in r[11]]
        for k in names: t[k] = t.get(k, 0) + 1
        sm = any(k in SMILE for k in names); vi = any(k.startswith('viseme_') for k in names)
        kinds['smileOrCheekSquintOnWithAVisemeOn' if sm and vi else 'smileOrCheekSquintOnNoViseme' if sm else 'visemeOnNoSmileOrCheekSquint' if vi else 'neither'] += 1
        for k, b in r[11]:
            if k == 'jawOpen': jaw += 1; jawSum += b
    return dict(frames=len(S), framesEachShapeStandsIn=dict(sorted(t.items(), key=lambda kv: -kv[1])), framesByKind=kinds, framesWithJawOpenOn=jaw,
                meanByteOfJawOpenWhereOn=round(jawSum / jaw, 1) if jaw else None)
MORE = [r for r in R if r[4] > r[3]]
out['framesWhereBReadsMoreOver10'] = told(MORE); out['allFramesThatMoveTheBox'] = told(R)
out['sumOfBsCountOverAsInTheFramesOfMore'] = int(sum(r[4] - r[3] for r in MORE)); out['framesOfMoreWith15OrMoreFurtherOffOnB'] = int(sum(1 for r in MORE if r[5] >= 15))
out['framesOfMoreWhereBsCountIsOverAsBy10OrMore'] = int(sum(1 for r in MORE if r[4] - r[3] >= 10))
NV = [r for r in R if any(k in ('mouthSmileLeft', 'mouthSmileRight') for k, b in r[11]) and not any(k.startswith('viseme_') for k, b in r[11])]
out['framesWithTheSmileOnAndNoViseme'] = dict(all=told(NV), with15OrMoreFurtherOffOnB=told([r for r in NV if r[5] >= 15]), with1To14FurtherOffOnB=told([r for r in NV if 1 <= r[5] < 15]),
                                              withNoneFurtherOffOnB=told([r for r in NV if r[5] == 0]), sumFurtherOffOnB=int(sum(r[5] for r in NV)),
                                              lineFilesOfTheFramesWith15OrMore=sorted({r[0] for r in NV if r[5] >= 15}))
# ADDED in this file (a copy of the NV reader, whose lines above are unchanged): the ten frames of those with the smile on and no viseme
# that hold the most points further off on B, each with its line file, its frame and the bytes of every shape that stands in it.
out['theTenFramesOfThoseWithMostFurtherOffOnB'] = [dict(id=r[0], frame=r[1], bytes=dict(r[11]), **dict(zip(KEYS, r[2:11]))) for r in sorted(NV, key=lambda r: (-r[5], r[0], r[1]))[:10]]
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', len(rows), 'faces', len(cache), 'that move the box', N)
