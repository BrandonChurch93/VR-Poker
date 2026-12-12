"""how_many_points_hold_the_further_off_point_frames_that_stay_and_those_that_do_not_by_sum_over_every_frame.py (second builder; Dec 12, after B6898): a
READER BY SUM over line files. NO head file is made, no trial; the only file written is its own record (--out). Run from
pipeline/heads/donnie/tripo:
    PYTHONPATH=. python3 -B second_builder/how_many_points_hold_the_further_off_point_frames_that_stay_and_those_that_do_not_by_sum_over_every_frame.py \\
        --root <a tree of the join> --head donnie-head.film.glb --json donnie-head.film.json --rows a,b,c --out record.json
The same sums as my further_off_point_frames_that_stay_parted_by_how_many_rows_stand_and_whether_a_shape_with_no_row_there_moves_
the_point_by_sum_over_every_frame.py (fdb794988, unchanged; this is a new file): a point-frame is FURTHER OFF when the off under
the named shapes' rows of weight 1 scaled is over the off under no rows by more than 10 degrees; it STAYS when the same holds
under rows made at the frame's own weights and added. This reader also counts, for each skin point of the lips' box, its moved
point-frames, its further off that stay and its further off that do not; and says how many points hold any, how many points
(taken from the most downward) hold half and nine tenths of each count, and the 12 points with the most (index in the head's
points, place at rest in mm).
NOT applied: beat floor, caps, eases and the adds of rest that the page lays on a spoken frame. It is a sum, not a draw: it
says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); g = ap.parse_args()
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
F = set(SETS[0]); BX = np.nonzero(skin & inbox)[0]; N0B = N0[BX]; MADE = {}
def made(s, b, w):
    r = MADE.get((s, b))
    if r is None:
        ws, _ = wanted_under(P0 + w * dP[s]); r = np.where(KEEP[s][BX][:, None], ws[BX] - N0B, 0.0).astype(np.float32); MADE[(s, b)] = r
    return r
PER = {l: dict(rowStands={}, movesWithNoRowThere={}) for l in ('stay', 'not')}; TAB = {l: [[0, 0] for _ in range(4)] for l in ('stay', 'not')}
PT = {l: np.zeros(len(BX), np.int64) for l in ('moved', 'stay', 'not')}
def cells(key, mult):
    P1 = P0.copy(); d = np.zeros_like(N0); d2 = np.zeros_like(N0B)
    for s, b in key:
        w = b / 255 * (scale if s == 'jawOpen' else 1.0); P1 += w * dP[s]
        if s in F: d += w * ROW[s]; d2 += made(s, b, w)
    selB = (skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]
    if not selB.any(): return None
    wanted, _ = wanted_under(P1); wn = wanted[BX][selB]; n = N0B[selB]; o0 = ang(n, wn)
    s1 = n + d[BX][selB]; s1 /= np.maximum(np.linalg.norm(s1, axis=1, keepdims=True), 1e-12); o1 = ang(s1, wn)
    s2 = n + d2[selB]; s2 /= np.maximum(np.linalg.norm(s2, axis=1, keepdims=True), 1e-12); o2 = ang(s2, wn)
    f1 = o1 > o0 + 10; f2 = o2 > o0 + 10; st = f1 & f2; ns = f1 & ~f2
    ix = np.nonzero(selB)[0]; PT['moved'][ix] += mult; PT['stay'][ix[st]] += mult; PT['not'][ix[ns]] += mult
    if f1.any():
        nr = np.zeros(int(selB.sum()), int); nm = np.zeros(int(selB.sum()), bool)
        for s, b in key:
            w = b / 255 * (scale if s == 'jawOpen' else 1.0); k = KEEP[s][BX][selB] if s in F else np.zeros(int(selB.sum()), bool)
            mv = MV[s][BX][selB] & ~k; nr += k; nm |= mv
            for lab, f in (('stay', st), ('not', ns)):
                c = int((f & k).sum())
                if c: PER[lab]['rowStands'][s] = PER[lab]['rowStands'].get(s, 0) + mult * c
                c = int((f & mv).sum())
                if c: PER[lab]['movesWithNoRowThere'][s] = PER[lab]['movesWithNoRowThere'].get(s, 0) + mult * c
        for lab, f in (('stay', st), ('not', ns)):
            for q in range(4):
                for y in (0, 1):
                    TAB[lab][q][y] += mult * int((f & (np.minimum(nr, 3) == q) & (nm == bool(y))).sum())
    return int(selB.sum()), int(f1.sum()), int((f1 & f2).sum()), int(f2.sum()), float(o0.sum()), float(o1.sum()), float(o2.sum())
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
taken = 0; T = [0, 0, 0, 0, 0.0, 0.0, 0.0]
for key, n in keys.items():
    r = cells(key, n)
    if r is None: continue
    taken += n
    for q in range(7): T[q] += n * r[q]
moved, fo1, stay, fo2, a0, a1, a2 = T
def hold(v):
    s = np.sort(v)[::-1]; cs = np.cumsum(s); tot = int(cs[-1]) if len(cs) else 0
    return dict(pointFrames=tot, pointsWithAny=int((v > 0).sum()), pointsThatHoldHalf=int(np.searchsorted(cs, tot / 2) + 1) if tot else 0, pointsThatHoldNineTenths=int(np.searchsorted(cs, tot * 0.9) + 1) if tot else 0)
ALL = PT['stay'] + PT['not']; HOLD = dict(furtherOff=hold(ALL), furtherOffThatStay=hold(PT['stay']), furtherOffThatDoNotStay=hold(PT['not']))
TOP = [dict(point=int(BX[i]), placeMm=[round(float(v), 1) for v in mm[BX[i]]], movedPointFrames=int(PT['moved'][i]), furtherOffThatStay=int(PT['stay'][i]), furtherOffThatDoNotStay=int(PT['not'][i])) for i in np.argsort(-ALL, kind='stable')[:12]]
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rows=SETS[0], rowsNamed=len(SETS[0]), framesThatMoveTheBox=taken, differentFacesRead=len(keys), movedPointFrames=moved,
           furtherOffUnderRowsOfWeight1Scaled=fo1, ofThoseStillFurtherOffUnderRowsMadeAtTheFramesWeights=stay, ofThoseNotFurtherOffUnderRowsMadeAtTheFramesWeights=fo1 - stay,
           furtherOffUnderRowsMadeAtTheFramesWeights=fo2, meanOffNoRows=round(a0 / moved, 3), meanOffRowsOfWeight1Scaled=round(a1 / moved, 3), meanOffRowsMadeAtTheFramesWeights=round(a2 / moved, 3),
           partedByRowsStanding0123plusThenNoYesAShapeWithNoRowThereMovesThePoint=TAB,
           perShape={l: {k: (lambda d: dict(sorted(d.items(), key=lambda kv: -kv[1])))(v) for k, v in PER[l].items()} for l in PER},
           skinPointsOfTheBox=int(len(BX)), pointsHolding=HOLD, the12PointsWithTheMostFurtherOff=TOP,
           rowsMadeInMemory=len(MADE), notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', taken, 'moved', moved, '| further off scaled', fo1, 'stay', stay, 'not', fo1 - stay, '| further off made', fo2, '| mean off', out['meanOffNoRows'], out['meanOffRowsOfWeight1Scaled'], out['meanOffRowsMadeAtTheFramesWeights'], '| made', len(MADE))
assert sum(map(sum, TAB['stay'])) == stay and sum(map(sum, TAB['not'])) == fo1 - stay, 'the table does not add to the counts'
for l in ('stay', 'not'):
    print(l, 'rows 0,1,2,3+ x no,yes', TAB[l], '| row stands', list(out['perShape'][l]['rowStands'].items())[:5], '| moves with no row there', list(out['perShape'][l]['movesWithNoRowThere'].items())[:5])
assert int(PT['stay'].sum()) == stay and int(PT['not'].sum()) == fo1 - stay and int(PT['moved'].sum()) == moved, 'the points do not add to the counts'
print('skin points of the box', len(BX), '|', HOLD)
print('top', [(t['point'], t['placeMm'], t['furtherOffThatStay'], t['furtherOffThatDoNotStay']) for t in TOP[:6]])
