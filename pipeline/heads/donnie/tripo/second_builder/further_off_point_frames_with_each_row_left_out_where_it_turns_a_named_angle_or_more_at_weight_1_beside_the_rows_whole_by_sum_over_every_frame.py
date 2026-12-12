"""further_off_point_frames_with_each_row_left_out_where_it_turns_a_named_angle_or_more_at_weight_1_beside_the_rows_whole_by_sum_over_every_frame.py (second builder; Dec 12, after B6945): a
READER BY SUM over line files. NO head file is made, no trial; the only file written is its own record (--out). Run from
pipeline/heads/donnie/tripo:
    PYTHONPATH=. python3 -B second_builder/further_off_point_frames_with_each_row_left_out_where_it_turns_a_named_angle_or_more_at_weight_1_beside_the_rows_whole_by_sum_over_every_frame.py \\
        --root <a tree of the join> --head donnie-head.film.glb --json donnie-head.film.json --rows a,b,c --turn 90 --out record.json
The same faces, box and rows as my further_off_point_frames_that_stay_and_those_that_do_not_by_the_greatest_turn_at_weight_1_of_
a_row_standing_there_by_sum_over_every_frame.py (d664b047d, unchanged; this is a new file). Over every moved point-frame of the
lips' box it reads the off (degrees between the summed normal and the normal wanted) three ways: under no rows; under the named
shapes' rows of weight 1 scaled, WHOLE; and under the same rows with each shape's row LEFT OUT (set to 0) at every point where
that row turns the stored normal --turn degrees or more at weight 1. FURTHER OFF: over the off under no rows by more than 10
degrees. It counts further off whole, further off left out, those in both; point-frames whose off is over 10 degrees each way;
the mean off each way; and the point-frames the leaving out makes worse or better by more than 10 degrees. Rows made at the
frame's own weights are NOT read here. A row left out at some points is a sum on paper: no file holds it, and it is no plan.
NOT applied: beat floor, caps, eases and the adds of rest that the page lays on a spoken frame. It is a sum, not a draw: it
says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); ap.add_argument('--turn', type=float, required=True); g = ap.parse_args()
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
F = set(SETS[0]); BX = np.nonzero(skin & inbox)[0]; N0B = N0[BX]
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)
ROWB = {s: ROW[s][BX] for s in F}; KEEPB = {s: KEEP[s][BX] for s in F}; TURNB = {s: np.where(KEEPB[s], ang(N0B, unit(N0B + ROWB[s])), 0.0) for s in F}
OUTB = {s: KEEPB[s] & (TURNB[s] >= g.turn) for s in F}; ROWC = {s: np.where(OUTB[s][:, None], 0.0, ROWB[s]) for s in F}
NAMES = ['moved', 'furtherOffWhole', 'furtherOffLeftOut', 'furtherOffBoth', 'over10NoRows', 'over10Whole', 'over10LeftOut', 'worseBy10LeftOut', 'betterBy10LeftOut', 'whereARowIsLeftOut', 'furtherOffWholeWhereARowIsLeftOut', 'furtherOffLeftOutWhereARowIsLeftOut']
def cells(key, mult):
    P1 = P0.copy(); d = np.zeros_like(N0B); dc = np.zeros_like(N0B); lo = np.zeros(len(BX), bool)
    for s, b in key:
        w = b / 255 * (scale if s == 'jawOpen' else 1.0); P1 += w * dP[s]
        if s in F: d += w * ROWB[s]; dc += w * ROWC[s]; lo |= OUTB[s]
    selB = (skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]
    if not selB.any(): return None
    wanted, _ = wanted_under(P1); wn = wanted[BX][selB]; n = N0B[selB]; o0 = ang(n, wn); o1 = ang(unit(n + d[selB]), wn); oc = ang(unit(n + dc[selB]), wn); lo = lo[selB]
    f1 = o1 > o0 + 10; fc = oc > o0 + 10
    return [int(selB.sum()), int(f1.sum()), int(fc.sum()), int((f1 & fc).sum()), int((o0 > 10).sum()), int((o1 > 10).sum()), int((oc > 10).sum()), int((oc > o1 + 10).sum()), int((o1 > oc + 10).sum()),
            int(lo.sum()), int((f1 & lo).sum()), int((fc & lo).sum())], [float(o0.sum()), float(o1.sum()), float(oc.sum())]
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
taken = 0; T = [0] * len(NAMES); A = [0.0, 0.0, 0.0]
for key, n in keys.items():
    r = cells(key, n)
    if r is None: continue
    taken += n
    for q in range(len(NAMES)): T[q] += n * r[0][q]
    for q in range(3): A[q] += n * r[1][q]
C = dict(zip(NAMES, T)); moved = C['moved']
LEFT = {s: int(OUTB[s].sum()) for s in sorted(F) if OUTB[s].any()}
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rows=SETS[0], rowsNamed=len(SETS[0]), framesThatMoveTheBox=taken, differentFacesRead=len(keys),
           aRowIsLeftOutWhereItTurnsThisManyDegreesOrMoreAtWeight1=g.turn, skinPointsOfTheBox=int(len(BX)), shapesWithARowLeftOutSomewhereInTheBox=len(LEFT),
           pointsOfTheBoxWhereEachShapesRowIsLeftOut=LEFT, pointsOfTheBoxWhereSomeRowIsLeftOut=int(np.any([OUTB[s] for s in F], axis=0).sum()) if F else 0,
           movedPointFrames=moved, movedPointFramesWhereARowOfTheFrameIsLeftOut=C['whereARowIsLeftOut'],
           furtherOffUnderRowsWhole=C['furtherOffWhole'], furtherOffUnderRowsLeftOut=C['furtherOffLeftOut'], furtherOffUnderBoth=C['furtherOffBoth'],
           furtherOffUnderRowsWholeWhereARowOfTheFrameIsLeftOut=C['furtherOffWholeWhereARowIsLeftOut'], furtherOffUnderRowsLeftOutWhereARowOfTheFrameIsLeftOut=C['furtherOffLeftOutWhereARowIsLeftOut'],
           pointFramesOver10DegreesNoRows=C['over10NoRows'], pointFramesOver10DegreesRowsWhole=C['over10Whole'], pointFramesOver10DegreesRowsLeftOut=C['over10LeftOut'],
           madeWorseByOver10ByTheLeavingOut=C['worseBy10LeftOut'], madeBetterByOver10ByTheLeavingOut=C['betterBy10LeftOut'],
           meanOffNoRows=round(A[0] / moved, 3), meanOffRowsWhole=round(A[1] / moved, 3), meanOffRowsLeftOut=round(A[2] / moved, 3),
           notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', taken, 'moved', moved, '| turn', g.turn, '| shapes with a row left out', len(LEFT), '| points where some row is left out', out['pointsOfTheBoxWhereSomeRowIsLeftOut'], 'of', len(BX))
print('further off whole', C['furtherOffWhole'], '| left out', C['furtherOffLeftOut'], '| both', C['furtherOffBoth'], '| where a row of the frame is left out: moved', C['whereARowIsLeftOut'], 'whole', C['furtherOffWholeWhereARowIsLeftOut'], 'left out', C['furtherOffLeftOutWhereARowIsLeftOut'])
print('over 10 degrees: no rows', C['over10NoRows'], '| whole', C['over10Whole'], '| left out', C['over10LeftOut'], '| worse by over 10', C['worseBy10LeftOut'], '| better by over 10', C['betterBy10LeftOut'])
print('mean off: no rows', out['meanOffNoRows'], '| whole', out['meanOffRowsWhole'], '| left out', out['meanOffRowsLeftOut'])
print('left out at most points', sorted(LEFT.items(), key=lambda kv: -kv[1])[:8])
