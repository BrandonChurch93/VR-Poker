#!/usr/bin/env python3
"""further_off_places_in_each_end_box_by_shape_over_every_frame_of_donnies_line_files.py (second builder; Dec 11, after B6685 (4)): read only.

    python3 -B further_off_places_in_each_end_box_by_shape_over_every_frame_of_donnies_line_files.py --root TREE --a A.glb --b B.glb --json TIER.json
        --end NAME:x0,y0,x1,y1 [--end ..] [--named RECORD.json ..] --out O.json

A NEW FILE; no reader of mine or of his is changed. The frames, the faces and the arithmetic (the first builder's of shape_normals.py,
copied) are as in my where_the_further_off_points_lie_on_two_files_over_every_frame_of_donnies_line_files.py (461053ec3). A is the
standing file (its shapes carry POSITION alone), B the trial file (the same points; some shapes carry a NORMAL row). A point-frame is one
skin point of an end box in one frame that moves it by 0.05 mm or more; it is FURTHER OFF when B's off is over A's by more than 10
degrees. For each --end box it says:
  - the point-frames, those over 10 degrees off on A and on B, those further off on B, and of the further-off ones how many were over 10
    (and over 90) degrees off on A already, and how many stood at 10 or under on A;
  - for each shape of B that carries a row: the further-off point-frames in the frames where that shape is on, and the further-off
    point-frames there would be WITH THAT ONE ROW LEFT OUT of the sum (B's other rows kept): the difference is what that row carries;
  - for EVERY shape: the further-off point-frames in the frames where it stands at a fifth or more (shapes laid together are each counted);
  - the five worst point-frames by degrees (B's off less A's), each with its frame, its place, both offs and the frame's shapes;
  - each shape ALONE at weight 1, at the points of the box that are further off in some frame: at how many of them A reads over 10
    degrees off, and B, and the greatest of each (whether the standing file reads the same shape off at the same places).
--named: records whose "the20PointsWithMostFramesFurtherOffOnB" points are marked in the five worst. NOT applied: the page's other rules
on a spoken frame. It changes nothing, says nothing of a px, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--a', required=True); ap.add_argument('--b', required=True)
ap.add_argument('--json', required=True); ap.add_argument('--end', action='append', required=True); ap.add_argument('--named', action='append', default=[]); ap.add_argument('--out', required=True)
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
assert not A['dN'], 'A must carry POSITION alone'
assert A['names'] == B['names'] and np.array_equal(A['P0'], B['P0']) and np.array_equal(A['TS'], B['TS']) and np.array_equal(A['N0'], B['N0']), 'not the same points'
for s in A['names']: assert np.array_equal(A['dP'][s], B['dP'][s]), 'not the same shapes'
P0 = A['P0']; N0 = A['N0']; TS = A['TS']; skin = A['skin']; n0 = glbedit.normals(P0, TS); mm = P0 * 1000
ends = []
for e in g.end:
    nm, bx = e.split(':'); x0, y0, x1, y1 = [float(v) for v in bx.split(',')]
    ends.append((nm, [x0, y0, x1, y1], np.where(skin & (mm[:, 0] >= x0) & (mm[:, 0] <= x1) & (mm[:, 1] >= y0) & (mm[:, 1] <= y1))[0]))
ROW = [s for s in B['names'] if s in B['dN'] and np.abs(B['dN'][s]).max() > 0]
named = {int(p['point']) for r in g.named for p in json.load(open(r))['the20PointsWithMostFramesFurtherOffOnB']}
def unit(v):
    with np.errstate(invalid='ignore'): return v / np.linalg.norm(v, axis=1, keepdims=True)
def wanted_at(sh):
    P1 = P0.copy()
    for s, w in sh: P1 += w * A['dP'][s]
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    wanted = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_); wanted = np.where(s_ < 1e-9, N0, wanted)
    return P1, wanted
count = {}; first = {}; files = 0; frames = 0
for f in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f) == 'index.json': continue
    d = json.load(open(f))
    if d.get('man') != 'Donnie' or d.get('kind') != 'line': continue
    files += 1; n = d['frames']; cu = {}
    for k, c in d['curves'].items():
        if k.startswith('eyeLook') or k not in A['dP']: continue
        cu[k] = [int(c)] * n if isinstance(c, (int, float)) else list(base64.b64decode(c))
    for i in range(n):
        key = tuple((k, v[i]) for k, v in cu.items() if v[i]); count[key] = count.get(key, 0) + 1; frames += 1
        if key not in first: first[key] = (d['id'], i)
Z = lambda: dict(pointFrames=0, over10OnA=0, over10OnB=0, furtherOffOnB=0, furtherOffOnA=0, furtherAndOver10OnAAlready=0, furtherAndOver90OnAAlready=0, furtherAndAt10OrUnderOnA=0)
tot = [Z() for _ in ends]
byRow = [{s: dict(framesItIsOn=0, furtherOffInThoseFrames=0, furtherOffThereWithItsRowLeftOut=0) for s in ROW} for _ in ends]
byAny = [{s: dict(framesAtAFifthOrMore=0, pointFramesThere=0, furtherOffThere=0) for s in A['names']} for _ in ends]
perPoint = [np.zeros(len(ix), np.int64) for _, _, ix in ends]; worst = [[] for _ in ends]
for key, c in count.items():
    sh = [(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key]
    P1, wanted = wanted_at(sh)
    for ei, (nm, bx, ix) in enumerate(ends):
        sel = np.linalg.norm(P1[ix] - P0[ix], axis=1) * 1000 >= 0.05
        if not sel.any(): continue
        q = ix[sel]; db = np.zeros((len(q), 3))
        for s, w in sh:
            if s in B['dN']: db += w * B['dN'][s][q]
        oa = ang(N0[q], wanted[q]); ob = ang(unit(N0[q] + db), wanted[q]); dd = ob - oa; fu = dd > 10
        t = tot[ei]; t['pointFrames'] += c * len(q); t['over10OnA'] += c * int((oa > 10).sum()); t['over10OnB'] += c * int((ob > 10).sum())
        t['furtherOffOnB'] += c * int(fu.sum()); t['furtherOffOnA'] += c * int((dd < -10).sum())
        t['furtherAndOver10OnAAlready'] += c * int((fu & (oa > 10)).sum()); t['furtherAndOver90OnAAlready'] += c * int((fu & (oa > 90)).sum()); t['furtherAndAt10OrUnderOnA'] += c * int((fu & (oa <= 10)).sum())
        np.add.at(perPoint[ei], np.where(sel)[0][fu], c)
        for s, w in sh:
            if s in byRow[ei]:
                r = byRow[ei][s]; r['framesItIsOn'] += c; r['furtherOffInThoseFrames'] += c * int(fu.sum())
                ob2 = ang(unit(N0[q] + db - w * B['dN'][s][q]), wanted[q]); r['furtherOffThereWithItsRowLeftOut'] += c * int(((ob2 - oa) > 10).sum())
            if w >= 0.2:
                r = byAny[ei][s]; r['framesAtAFifthOrMore'] += c; r['pointFramesThere'] += c * len(q); r['furtherOffThere'] += c * int(fu.sum())
        j = int(np.nanargmax(dd)); worst[ei].append((float(dd[j]), int(q[j]), float(oa[j]), float(ob[j]), key)); worst[ei].sort(key=lambda v: -v[0]); del worst[ei][5:]
r1 = lambda v: round(float(v), 1)
out_ends = []
for ei, (nm, bx, ix) in enumerate(ends):
    far = ix[perPoint[ei] > 0]; alone = []
    for s in A['names']:
        if not len(far): break
        d = A['dP'][s]; mv = np.linalg.norm(d[far], axis=1) * 1000 >= 0.05
        if not mv.any(): continue
        P1, wanted = wanted_at([(s, 1.0)]); q = far[mv]
        oa = ang(N0[q], wanted[q]); ob = ang(unit(N0[q] + (B['dN'][s][q] if s in B['dN'] else 0.0)), wanted[q])
        alone.append(dict(shape=s, carriesARowOnB=s in ROW, ofTheFurtherOffPointsItMoves=int(mv.sum()), over10OnA=int((oa > 10).sum()), over10OnB=int((ob > 10).sum()),
                          greatestOnADeg=r1(oa.max()), greatestOnBDeg=r1(np.nanmax(ob)), furtherOffOnBByOver10=int((ob - oa > 10).sum())))
    rows = {s: dict(r, carriedByItsRow=r['furtherOffInThoseFrames'] - r['furtherOffThereWithItsRowLeftOut']) for s, r in byRow[ei].items()}
    anyS = {s: dict(r, furtherOffIn1000PointFrames=round(1000.0 * r['furtherOffThere'] / r['pointFramesThere'], 1) if r['pointFramesThere'] else None) for s, r in byAny[ei].items() if r['framesAtAFifthOrMore']}
    out_ends.append(dict(name=nm, boxMm=bx, skinPoints=int(len(ix)), pointsFurtherOffInSomeFrame=int(len(far)), totals=tot[ei], byShapeThatCarriesARow=rows,
                         byAnyShapeAtAFifthOrMore=anyS,
                         theFiveWorstByDegrees=[dict(id=first[k][0], frame=first[k][1], point=p, xMm=r1(mm[p, 0]), yMm=r1(mm[p, 1]), zMm=r1(mm[p, 2]), amongTheNamed=p in named,
                                                     offOnADeg=r1(a), offOnBDeg=r1(b), furtherByDeg=r1(dv), shapesOfTheFrame={s: round(w / 255 * (scale if s == 'jawOpen' else 1.0), 3) for s, w in k})
                                                for dv, p, a, b, k in worst[ei]],
                         eachShapeAloneAtWeight1AtTheFurtherOffPoints=alone))
out = dict(tool='pipeline/heads/donnie/tripo/second_builder/further_off_places_in_each_end_box_by_shape_over_every_frame_of_donnies_line_files.py', root=g.root,
           a=dict(file=os.path.basename(g.a), sha256=A['sha']), b=dict(file=os.path.basename(g.b), sha256=B['sha']), jawScale=scale, lineFilesRead=files, framesRead=frames,
           differentFaces=len(count), shapesOfBThatCarryARow=ROW, ends=out_ends, notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print('files', files, 'frames', frames, 'faces', len(count), 'row shapes', len(ROW), [(e['name'], e['totals']['furtherOffOnB']) for e in out_ends])
