"""the_off_parted_by_the_greatest_weight_of_a_row_standing_at_the_point_in_the_frame_under_rows_scaled_one_row_fitted_at_named_times_and_two_rows_a_shape_by_sum_over_every_frame.py (second builder; Dec 12, after B6945): a
READER BY SUM over line files. NO head file is made, no trial; the only file written is its own record (--out). Run from
pipeline/heads/donnie/tripo:
    PYTHONPATH=. python3 -B second_builder/the_off_parted_by_the_greatest_weight_of_a_row_standing_at_the_point_in_the_frame_under_rows_scaled_one_row_fitted_at_named_times_and_two_rows_a_shape_by_sum_over_every_frame.py \\
        --root <a tree of the join> --head donnie-head.film.glb --json donnie-head.film.json --rows a,b,c --times 1,2 --knots 0.5,2 --out record.json
The same faces, box, rows and sums (no rows, SCALED, one row FITTED AT t, TWO ROWS) as my the_off_under_two_rows_a_shape_knotted_
at_named_times_its_mean_standing_weight_beside_one_row_fitted_at_named_times_and_rows_scaled_by_sum_over_every_frame.py (6081c8a95,
unchanged; this is a new file). It parts each moved point-frame of the lips' box NOT by how many rows stand there but by the
GREATEST WEIGHT among the rows standing at the point in the frame (the frame's weight of a shape whose row is not nought at the
point; the jaw's with the page's scale): no row stands; over 0 to 0.25; over 0.25 to 0.5; over 0.5 to 0.75; over 0.75. Said for
each part and each sum: the moved point-frames, those further off than under no rows by over 10 degrees, the mean off, and those
off over 20 degrees. The sums are in memory; no file holds them; they are read to part the off, and are no plan.
NOT applied: beat floor, caps, eases and the adds of rest that the page lays on a spoken frame. It is a sum, not a draw: it
says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); ap.add_argument('--times', required=True); ap.add_argument('--knots', default='0.5,2'); g = ap.parse_args(); TIMES = [float(v) for v in g.times.split(',')]; LO, HI = [float(v) for v in g.knots.split(',')]; NK = len(TIMES) + 1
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
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)
ROWB = {s: ROW[s][BX] for s in F}; KEEPB = {s: KEEP[s][BX] for s in F}; AX = {}; TH = {}; OK = {}
for s in F:
    wb = unit(N0B + ROWB[s]); ax = np.cross(N0B, wb); ln = np.linalg.norm(ax, axis=1); OK[s] = KEEPB[s] & (ln > 1e-9); AX[s] = np.cross(ax / np.maximum(ln, 1e-12)[:, None], N0B)
    TH[s] = np.where(OK[s], np.arccos(np.clip((N0B * wb).sum(1), -1, 1)), 0.0)
def arc(s, w):
    t = (w * TH[s])[:, None]; return np.where(OK[s][:, None], N0B * (np.cos(t) - 1) + AX[s] * np.sin(t), w * ROWB[s])
def made(s, b, w):
    r = MADE.get((s, b))
    if r is None:
        ws, _ = wanted_under(P0 + w * dP[s]); r = np.where(KEEPB[s][:, None], ws[BX] - N0B, 0.0).astype(np.float32); MADE[(s, b)] = r
    return r
PARTS = 5
def cells(key, mult):
    P1 = P0.copy(); d = np.zeros_like(N0B); dk = [np.zeros_like(N0B) for _ in range(NK)]; gw = np.zeros(len(BX))
    for s, b in key:
        w = b / 255 * (scale if s == 'jawOpen' else 1.0); P1 += w * dP[s]
        if s in F:
            d += w * ROWB[s]; gw = np.maximum(gw, w * KEEPB[s])
            for k in range(len(TIMES)): dk[k] += w * ROWK[k][s]
            if s in R1: dk[NK - 1] += min(w, KA[s]) * R1[s] + max(w - KA[s], 0.0) * R2[s]
    selB = (skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]
    if not selB.any(): return None
    wanted, _ = wanted_under(P1); wn = wanted[BX][selB]; n = N0B[selB]; g_ = gw[selB]; q = np.where(g_ <= 0, 0, np.minimum(np.ceil(g_ * 4 - 1e-9), PARTS - 1)).astype(int)
    o0 = ang(n, wn); o1 = ang(unit(n + d[selB]), wn); ok = [ang(unit(n + x[selB]), wn) for x in dk]
    cnt = np.stack([np.bincount(q, minlength=PARTS), np.bincount(q[o1 > o0 + 10], minlength=PARTS)] + [np.bincount(q[o > o0 + 10], minlength=PARTS) for o in ok])
    off = np.stack([np.bincount(q, weights=o, minlength=PARTS) for o in [o0, o1] + ok])
    ov = np.array([[int((o > 10).sum()) for o in [o0, o1] + ok], [int((o > 20).sum()) for o in [o0, o1] + ok], [int((o < o0 - 10).sum()) for o in [o0, o1] + ok]], np.int64)
    o20 = np.stack([np.bincount(q[o > 20], minlength=PARTS) for o in [o0, o1] + ok])
    return cnt, off, ov, o20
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
SB = {s: 0 for s in F}; SN = {s: 0 for s in F}
for key, n in keys.items():
    for s, b in key:
        if s in F: SB[s] += n * b; SN[s] += n
MEANWT = {}; ROWK = [dict() for _ in TIMES]; HELD = [[] for _ in range(NK)]; R1 = {}; R2 = {}; KA = {}; KB = {}
for s in F:
    if not SN[s]:
        for k in range(len(TIMES)): ROWK[k][s] = np.zeros_like(N0B)
        continue
    m = SB[s] / SN[s] / 255 * (scale if s == 'jawOpen' else 1.0); MEANWT[s] = m
    for k, t in enumerate(TIMES):
        v = t * m
        if v > 1: v = 1.0; HELD[k].append(s)
        ws, _ = wanted_under(P0 + v * dP[s]); ROWK[k][s] = np.where(KEEPB[s][:, None], (ws[BX] - N0B) / v, 0.0)
    a_ = LO * m; b_ = HI * m
    if b_ > 1: b_ = 1.0; HELD[NK - 1].append(s)
    assert 0 < a_ < b_, (s, a_, b_)
    wa, _ = wanted_under(P0 + a_ * dP[s]); wb_, _ = wanted_under(P0 + b_ * dP[s]); Da = np.where(KEEPB[s][:, None], wa[BX] - N0B, 0.0); Db = np.where(KEEPB[s][:, None], wb_[BX] - N0B, 0.0)
    KA[s] = a_; KB[s] = b_; R1[s] = Da / a_; R2[s] = (Db - Da) / (b_ - a_)
taken = 0; CN = np.zeros((2 + NK, PARTS), np.int64); OF = np.zeros((2 + NK, PARTS)); OV = np.zeros((3, 2 + NK), np.int64); O20 = np.zeros((2 + NK, PARTS), np.int64)
for key, n in keys.items():
    r = cells(key, n)
    if r is None: continue
    taken += n; CN += n * r[0].astype(np.int64); OF += n * r[1]; OV += n * r[2]; O20 += n * r[3].astype(np.int64)
lab = ['noRowStands', 'over0To0.25', 'over0.25To0.5', 'over0.5To0.75', 'over0.75']; row = lambda v: {lab[q]: int(v[q]) for q in range(PARTS)}
mean = lambda v: {lab[q]: (round(float(v[q] / CN[0][q]), 3) if CN[0][q] else None) for q in range(PARTS)}; moved = int(CN[0].sum()); tn = [('%g' % t) for t in TIMES] + ['twoRows']
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rows=SETS[0], rowsNamed=len(SETS[0]), framesThatMoveTheBox=taken, differentFacesRead=len(keys), skinPointsOfTheBox=int(len(BX)),
           movedPointFrames=moved, times=TIMES, twoRows=dict(lowKnotTimesTheMean=LO, highKnotTimesTheMean=HI, how='min(w, a) * Da / a + max(w - a, 0) * (Db - Da) / (b - a); a = lo * m, b = min(hi * m, 1); Da, Db the row made at a, b', knots={s: [round(KA[s], 4), round(KB[s], 4)] for s in SETS[0] if s in KA}), furtherOffUnderRowsOfWeight1Scaled=int(CN[1].sum()), furtherOffUnderRowsFittedAtTimesTheMeanStandingWeight={tn[k]: int(CN[2 + k].sum()) for k in range(NK)},
           meanOffNoRows=round(float(OF[0].sum() / moved), 3), meanOffScaled=round(float(OF[1].sum() / moved), 3), meanOffFittedAtTimes={tn[k]: round(float(OF[2 + k].sum() / moved), 3) for k in range(NK)},
           byTheGreatestWeightOfARowStandingAtThePointInTheFrame=dict(offOver20NoRows=row(O20[0]), offOver20Scaled=row(O20[1]), offOver20FittedAtTimes={tn[k]: row(O20[2 + k]) for k in range(NK)}, movedPointFrames=row(CN[0]), furtherOffScaled=row(CN[1]), furtherOffFittedAtTimes={tn[k]: row(CN[2 + k]) for k in range(NK)},
                                                   meanOffNoRows=mean(OF[0]), meanOffScaled=mean(OF[1]), meanOffFittedAtTimes={tn[k]: mean(OF[2 + k]) for k in range(NK)}),
           pointFramesOffOver10Degrees=dict(noRows=int(OV[0][0]), scaled=int(OV[0][1]), fittedAtTimes={tn[k]: int(OV[0][2 + k]) for k in range(NK)}),
           pointFramesOffOver20Degrees=dict(noRows=int(OV[1][0]), scaled=int(OV[1][1]), fittedAtTimes={tn[k]: int(OV[1][2 + k]) for k in range(NK)}),
           pointFramesNearerThanUnderNoRowsByOver10Degrees=dict(scaled=int(OV[2][1]), fittedAtTimes={tn[k]: int(OV[2][2 + k]) for k in range(NK)}),
           meanStandingWeightOfEachShape={s: round(MEANWT[s], 4) for s in SETS[0] if s in MEANWT}, shapesWhoseWeightWasHeldTo1AtTimes={tn[k]: sorted(HELD[k]) for k in range(NK)},
           shapesOfTheRowsThatStandInNoFrame=[s for s in SETS[0] if s not in MEANWT], notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', taken, 'moved', moved, '| times', TIMES, '| knots', LO, HI)
print('further off: scaled', out['furtherOffUnderRowsOfWeight1Scaled'], '| fitted at times', out['furtherOffUnderRowsFittedAtTimesTheMeanStandingWeight'], '| held to 1', out['shapesWhoseWeightWasHeldTo1AtTimes'])
print('mean off: no rows', out['meanOffNoRows'], '| scaled', out['meanOffScaled'], '| fitted at times', out['meanOffFittedAtTimes'])
print('over 10:', out['pointFramesOffOver10Degrees'])
print('over 20:', out['pointFramesOffOver20Degrees'])
print('nearer by over 10:', out['pointFramesNearerThanUnderNoRowsByOver10Degrees'])
b = out['byTheGreatestWeightOfARowStandingAtThePointInTheFrame']
for k_ in ['movedPointFrames', 'furtherOffScaled', 'meanOffNoRows', 'meanOffScaled', 'offOver20NoRows', 'offOver20Scaled']: print(k_, list(b[k_].values()))
for k_ in ['furtherOffFittedAtTimes', 'meanOffFittedAtTimes', 'offOver20FittedAtTimes']:
    for t_ in tn: print(k_, t_, list(b[k_][t_].values()))
