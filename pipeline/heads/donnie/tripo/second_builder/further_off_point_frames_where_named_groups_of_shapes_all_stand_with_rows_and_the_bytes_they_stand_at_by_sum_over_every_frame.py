#!/usr/bin/env python3
"""further_off_point_frames_where_named_groups_of_shapes_all_stand_with_rows_and_the_bytes_they_stand_at_by_sum_over_every_
frame.py (second builder; Dec 12, after B6884): a READER BY SUM over line files. NO head file is made, no trial; the only file
written is its own record (--out). Run from the folder above:

    PYTHONPATH=. python3 -B second_builder/further_off_point_frames_where_named_groups_of_shapes_all_stand_with_rows_and_the_bytes_they_stand_at_by_sum_over_every_frame.py \\
        --root TREE --head TIER.glb --json TIER.json --rows a,b,c --groups "a+b+c;d+e" [--top 8] [--box=..] --out O.json

A NEW FILE; no reader of mine is changed. It is my where_the_further_off_points_of_named_twos_of_shapes_lie_by_sum_over_every_
frame.py (c63d709e3) copied, with two changes: a GROUP may name two shapes or more, and stands at a moved point of a frame
when EVERY shape of it has a byte over 0 in the frame and a row at the point; and for each group it writes the mean byte (0 to
255, as the line file holds it; jawOpen's byte before the page's scale) of each of its shapes, weighted by the moved
point-frames where all stand and, apart, by the further off of those. Its sum, its frames and its meaning of FURTHER OFF are
unchanged. NOT applied: beat floor, caps, eases and the adds of rest that the page lays on a spoken frame. It is a sum, not a
draw: it says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--groups', required=True); ap.add_argument('--top', type=int, default=8); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); g = ap.parse_args()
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
ang = lambda u, v: np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1)))
def wanted_under(P1):
    n1 = glbedit.normals(P1, TS); ax = np.cross(n0, n1); s_ = np.linalg.norm(ax, axis=1, keepdims=True); c_ = (n0 * n1).sum(1, keepdims=True); kx = ax / np.maximum(s_, 1e-12)
    w = N0 * c_ + np.cross(kx, N0) * s_ + kx * (kx * N0).sum(1, keepdims=True) * (1 - c_)
    return np.where(s_ < 1e-9, N0, w), n1
dP = {s: glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(float) for i, s in enumerate(names)}
SETS = [[s for s in g.rows.split(',') if s]]
for F in SETS:
    for s in F: assert s in dP, 'no shape of the file: ' + s
MV = {s: np.linalg.norm(dP[s], axis=1) > 1e-9 for s in dP}; ROW = {}; KEEP = {}
for s in sorted(set(sum(SETS, []))):
    ws, ns = wanted_under(P0 + dP[s]); KEEP[s] = skin & MV[s] & (ang(n0, ns) > 5); ROW[s] = np.where(KEEP[s][:, None], ws - N0, 0.0)
F = set(SETS[0]); TW = [tuple(t.split('+')) for t in g.groups.split(';') if t]
for t in TW:
    if len(t) < 2 or any(x not in dP or x not in F for x in t): raise SystemExit('a group is not shapes of the set: ' + '+'.join(t))
STAND = {t: np.zeros(len(P0)) for t in TW}; CNT = {t: np.zeros(len(P0)) for t in TW}; BYF = {t: {x: 0 for x in t} for t in TW}; BYS = {t: {x: 0 for x in t} for t in TW}
def cells(sh):
    P1 = P0.copy(); d = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * dP[s]
        if s in F: d += w * ROW[s]
    sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    if not sel.any(): return 0, 0, []
    wanted, _ = wanted_under(P1); o0 = ang(N0[sel], wanted[sel]); sd = N0 + d; sd /= np.maximum(np.linalg.norm(sd, axis=1, keepdims=True), 1e-12); f = ang(sd[sel], wanted[sel]) > o0 + 10
    names = {s for s, _ in sh}; idx = np.nonzero(sel)[0]; res = []
    for t in TW:
        if all(x in names for x in t):
            b = np.logical_and.reduce([KEEP[x][sel] for x in t])
            if b.any(): res.append((t, idx[b], idx[b & f]))
    return int(sel.sum()), int(f.sum()), res
keys = {}; files = 0; frames = 0; unknown = set()
for f_ in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f_) == 'index.json': continue
    d_ = json.load(open(f_))
    if d_.get('man') != 'Donnie' or d_.get('kind') != 'line': continue
    files += 1; n = d_['frames']; cu = {}
    for k, c in d_['curves'].items():
        if k.startswith('eyeLook'): continue
        if k not in dP: unknown.add(k); continue
        cu[k] = [int(c)] * n if isinstance(c, (int, float)) else list(base64.b64decode(c))
    for i in range(n):
        frames += 1; key = tuple((k, v[i]) for k, v in cu.items() if v[i]); keys[key] = keys.get(key, 0) + 1
taken = 0; moved = 0; further = 0
for key, n in keys.items():
    m_, f_n, res = cells([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key])
    if m_ == 0: continue
    taken += n; moved += n * m_; further += n * f_n
    bt = dict(key)
    for t, ib, ifo in res:
        STAND[t][ib] += n; CNT[t][ifo] += n
        for x in t: BYF[t][x] += n * len(ifo) * bt[x]; BYS[t][x] += n * len(ib) * bt[x]
r1 = lambda v: [round(float(x), 1) for x in v]
twos = []
for t in TW:
    c = CNT[t]; h = c > 0; tot = float(c.sum()); o = np.argsort(-c)
    row = dict(shapes=list(t), movedPointFramesWhereAllStandWithARow=int(STAND[t].sum()), furtherOffOfThose=int(tot), pointsWhereAllStandWithARow=int((STAND[t] > 0).sum()), pointsThatHoldAnyFurtherOff=int(h.sum()))
    st = float(STAND[t].sum())
    if st: row.update(meanByteOfEachShapeWhereAllStandWithARow={x: round(BYS[t][x] / st, 1) for x in t})
    if tot:
        row.update(meanByteOfEachShapeAtTheFurtherOff={x: round(BYF[t][x] / tot, 1) for x in t}, boxMmOfThosePoints=dict(min=r1(mm[h].min(0)), max=r1(mm[h].max(0))), meanPlaceMmWeightedByFurtherOff=r1((mm * c[:, None]).sum(0) / tot),
                   furtherOffAtXUnder0=int(c[mm[:, 0] < 0].sum()), furtherOffAtX0OrOver=int(c[mm[:, 0] >= 0].sum()), shareOnThe10PointsWithTheMost=round(float(c[o[:10]].sum()) / tot, 3),
                   thePointsWithTheMost=[dict(point=int(i), placeMm=r1(mm[i]), furtherOff=int(c[i]), movedPointFramesWhereAllStand=int(STAND[t][i])) for i in o[:g.top] if c[i] > 0])
    twos.append(row)
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rows=SETS[0], rowsNamed=len(SETS[0]), framesThatMoveTheBox=taken, differentFacesRead=len(keys), movedPointFrames=moved, furtherOffPointFrames=further,
           groups=twos, notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', taken, 'moved', moved, 'further off', further)
for r in twos: print(' ', '+'.join(r['shapes']), r['movedPointFramesWhereAllStandWithARow'], r['furtherOffOfThose'], 'points', r['pointsThatHoldAnyFurtherOff'], 'box', r.get('boxMmOfThosePoints'), 'mean', r.get('meanPlaceMmWeightedByFurtherOff'), 'x<0', r.get('furtherOffAtXUnder0'), 'x>=0', r.get('furtherOffAtX0OrOver'), 'bytes all', r.get('meanByteOfEachShapeWhereAllStandWithARow'), 'bytes further', r.get('meanByteOfEachShapeAtTheFurtherOff'))
