#!/usr/bin/env python3
"""further_off_point_frames_on_low_triangles_by_sum_for_two_sets_of_rows_over_every_frame.py (second builder; Dec 11, after B6776): a
READER BY SUM over line files. NO head file is made, no trial; the only file written is its own record (--out). Run from the folder
above:

    PYTHONPATH=. python3 -B second_builder/further_off_point_frames_on_low_triangles_by_sum_for_two_sets_of_rows_over_every_frame.py \
        --root TREE --head TIER.glb --json TIER.json --rows-first a,b,c --rows-second a,b,c,d [--box=-45,-110,45,-70] --out O.json

A NEW FILE; no reader of mine is changed. It is my every_frame_that_moves_the_box_by_sum_for_two_sets_of_rows_point_beside_point.py
(d5e955378) with this ADDED: --under MM (required). A LOW point is a skin point of --box whose place (rounded to 1e-6 of the file's
unit) is a corner of a skin triangle under MM mm high at rest (twice its area over its longest side; lines copied from my off_by_
point_on_two_files_over_every_frame_with_the_points_on_low_triangles_left_out.py). The record tells, for each set of rows, how many
of its further-off point-frames fall on LOW points and how many on the others, how many points hold any, and the ten points that
hold the most under the second set (index, rest place in mm, low or not, the two counts). WHICH FRAMES: every
frame of Donnie's line files under TREE/public/faces that moves a skin point of --box by 0.05 mm or more; weight = byte over
255, jawOpen times DONNIE_SPEECH_JAW_SCALE of TREE/src/faces/face.ts; eyeLook curves left out. WHAT IT SUMS: as my points_further_
off_than_with_no_rows_under_a_face_for_two_sets_of_rows_by_sum_no_file_made.py (those lines are copied): the row a named shape is
given IN MEMORY, shaded = stored + the sum of weight x row made one long, wanted, off; done with NO rows, with --rows-first and with
--rows-second, point set beside point. A point is further off under a set when its off under the set is over its off with no rows
by more than 10 degrees. NOT applied: beat floor, caps, eases and the adds of rest that the page lays on a spoken frame. It is a
sum, not a draw: it says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows-first', required=True); ap.add_argument('--rows-second', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--under', type=float, required=True); ap.add_argument('--out', required=True); g = ap.parse_args()
m = re.search(r'const DONNIE_SPEECH_JAW_SCALE = ([0-9.]+);', open(os.path.join(g.root, 'src/faces/face.ts')).read())
if not m: raise SystemExit('DONNIE_SPEECH_JAW_SCALE not found in src/faces/face.ts')
scale = float(m.group(1))
J, B = glbio.load(g.head); mi, pr = glbio.mesh(J, B, 'head'); names = (J['meshes'][mi].get('extras') or {}).get('targetNames') or []
assert not any('NORMAL' in t for t in pr.get('targets', [])), 'this sum is for a file whose shapes carry POSITION alone'
P0 = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float); N0 = glbio.acc(J, B, pr['attributes']['NORMAL']).astype(float); T = glbio.acc(J, B, pr['indices']).reshape(-1, 3).astype(int)
own = json.load(open(g.json))['fit']['linings']['trianglesThatOwnTexels']; TS = T[:own]
skin = np.zeros(len(P0), bool); skin[TS.ravel()] = True; skin &= np.linalg.norm(N0, axis=1) > 1e-6
N0 /= np.maximum(np.linalg.norm(N0, axis=1, keepdims=True), 1e-12); n0 = glbedit.normals(P0, TS); x0, y0, x1, y1 = [float(v) for v in g.box.split(',')]; mm = P0 * 1000
inbox = (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1)
_, wp = np.unique(np.round(P0 / 1e-6).astype(np.int64), axis=0, return_inverse=True); wp = wp.ravel()
_a, _b, _c = mm[TS[:, 0]], mm[TS[:, 1]], mm[TS[:, 2]]; _ar = np.linalg.norm(np.cross(_b - _a, _c - _a), axis=1) / 2
_sd = np.maximum(np.maximum(np.linalg.norm(_b - _a, axis=1), np.linalg.norm(_c - _b, axis=1)), np.linalg.norm(_a - _c, axis=1))
_h = np.where(_sd > 0, 2 * _ar / np.maximum(_sd, 1e-30), 0.0); hmin = np.full(wp.max() + 1, np.inf)
for _k in range(3): np.minimum.at(hmin, wp[TS[:, _k]], _h)
low = skin & inbox & (hmin[wp] < g.under); acc1 = np.zeros(len(P0), np.int64); acc2 = np.zeros(len(P0), np.int64); E_ = np.zeros(0, np.int64)
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def wanted_under(P1):
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    w = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    return np.where(s_ < 1e-9, N0, w), n1
dP = {s: glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(float) for i, s in enumerate(names)}
F1 = [s for s in g.rows_first.split(',') if s]; F2 = [s for s in g.rows_second.split(',') if s]
for s in F1 + F2: assert s in dP, 'no shape of the file: ' + s
ROW = {}; rowsGiven = {}
for s in sorted(set(F1 + F2)):
    ws, ns = wanted_under(P0 + dP[s]); keep = skin & (np.linalg.norm(dP[s], axis=1) > 1e-9) & (ang(n0, ns) > 5)
    ROW[s] = np.where(keep[:, None], ws - N0, 0.0); rowsGiven[s] = int(keep.sum())
def cells(sh):
    P1 = P0.copy(); d1 = np.zeros_like(N0); d2 = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * dP[s]
        if s in F1: d1 += w * ROW[s]
        if s in F2: d2 += w * ROW[s]
    sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    if not sel.any(): return (0,) * 7 + (E_, E_)
    wanted, _ = wanted_under(P1); s1 = N0 + d1; s1 /= np.maximum(np.linalg.norm(s1, axis=1, keepdims=True), 1e-12); s2 = N0 + d2; s2 /= np.maximum(np.linalg.norm(s2, axis=1, keepdims=True), 1e-12)
    o0 = ang(N0[sel], wanted[sel]); o1 = ang(s1[sel], wanted[sel]); o2 = ang(s2[sel], wanted[sel]); f1 = o1 > o0 + 10; f2 = o2 > o0 + 10
    ix = np.nonzero(sel)[0]
    return (int(sel.sum()), int((o0 > 10).sum()), int((o1 > 10).sum()), int((o2 > 10).sum()), int(f1.sum()), int(f2.sum()), int((f1 & f2).sum()), ix[f1], ix[f2])
cache = {}; R = []; files = 0; frames = 0; unknown = set()
for f in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f) == 'index.json': continue
    d = json.load(open(f))
    if d.get('man') != 'Donnie' or d.get('kind') != 'line': continue
    files += 1; n = d['frames']; cu = {}
    for k, c in d['curves'].items():
        if k.startswith('eyeLook'): continue
        if k not in dP: unknown.add(k); continue
        cu[k] = [int(c)] * n if isinstance(c, (int, float)) else list(base64.b64decode(c))
    for i in range(n):
        frames += 1; key = tuple((k, v[i]) for k, v in cu.items() if v[i])
        if key not in cache: cache[key] = cells([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key])
        r = cache[key]
        if r[0] > 0: R.append((d['id'], i) + r[:7]); acc1[r[7]] += 1; acc2[r[8]] += 1
cnt = lambda fn: int(sum(1 for r in R if fn(r))); tot = lambda j: int(sum(r[j] for r in R))
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rowsFirst=F1, rowsSecond=F2, pointsGivenARowInMemoryByShape=rowsGiven,
           framesThatMoveTheBox=len(R), differentFacesRead=len(cache),
           sumOver10=dict(noRows=tot(3), first=tot(4), second=tot(5)),
           sumFurtherOffThanWithNoRowsByOver10Deg=dict(first=tot(6), second=tot(7), underBoth=tot(8)),
           framesWith15OrMoreFurtherOff=dict(first=cnt(lambda r: r[6] >= 15), second=cnt(lambda r: r[7] >= 15)),
           framesWith1OrMoreFurtherOff=dict(first=cnt(lambda r: r[6] >= 1), second=cnt(lambda r: r[7] >= 1)),
           framesWhereTheSecondHoldsFewerFurtherOffThanTheFirst=cnt(lambda r: r[7] < r[6]), framesWhereTheTwoHoldTheSame=cnt(lambda r: r[7] == r[6]),
           framesWhereTheSecondHoldsMore=cnt(lambda r: r[7] > r[6]),
           framesWhereTheSecondsCountOver10IsUnderTheFirsts=cnt(lambda r: r[5] < r[4]), framesWhereTheSecondsCountOver10IsOverTheFirsts=cnt(lambda r: r[5] > r[4]),
           greatestFurtherOffInAFrame=dict(first=max((r[6] for r in R), default=0), second=max((r[7] for r in R), default=0)),
           notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
half = lambda acc: dict(onLowPoints=int(acc[low].sum()), onTheOtherPoints=int(acc[~low].sum()), lowPointsThatHoldAny=int((acc[low] > 0).sum()), otherPointsThatHoldAny=int((acc[~low] > 0).sum()))
out['underMm'] = g.under; out['skinPointsOfTheBox'] = int((skin & inbox).sum()); out['lowPointsOfTheBox'] = int(low.sum())
out['furtherOffPointFramesByPoint'] = dict(first=half(acc1), second=half(acc2))
out['theTenPointsThatHoldMostUnderTheSecond'] = [dict(point=int(i), restMm=[round(float(c), 2) for c in mm[i]], low=bool(low[i]), first=int(acc1[i]), second=int(acc2[i])) for i in np.argsort(-acc2, kind='stable')[:10]]
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', len(R), '| over 10', json.dumps(out['sumOver10']), '| further off', json.dumps(out['sumFurtherOffThanWithNoRowsByOver10Deg']), '| 15+', json.dumps(out['framesWith15OrMoreFurtherOff']))
print('low points', out['lowPointsOfTheBox'], json.dumps(out['furtherOffPointFramesByPoint']))
