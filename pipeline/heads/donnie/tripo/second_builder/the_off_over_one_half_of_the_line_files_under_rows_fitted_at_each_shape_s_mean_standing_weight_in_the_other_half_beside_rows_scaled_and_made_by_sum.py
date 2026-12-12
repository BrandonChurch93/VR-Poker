"""the_off_over_one_half_of_the_line_files_under_rows_fitted_at_each_shape_s_mean_standing_weight_in_the_other_half_beside_rows_scaled_and_made_by_sum.py (second builder; Dec 12, after B6945): a
READER BY SUM over line files. NO head file is made, no trial; the only file written is its own record (--out). Run from
pipeline/heads/donnie/tripo:
    PYTHONPATH=. python3 -B second_builder/the_off_over_one_half_of_the_line_files_under_rows_fitted_at_each_shape_s_mean_standing_weight_in_the_other_half_beside_rows_scaled_and_made_by_sum.py \\
        --root <a tree of the join> --head donnie-head.film.glb --json donnie-head.film.json --rows a,b,c --half 0 --out record.json
The same faces, box, rows, parts and sums (SCALED, MADE, MEANW) as my the_off_under_rows_fitted_at_each_shape_s_mean_standing_
weight_beside_rows_of_weight_1_scaled_and_rows_made_parted_by_how_many_rows_stand_by_sum_over_every_frame.py (be1cc1ef2,
unchanged; this is a new file), but the line files are PARTED IN TWO HALVES by their place in the sorted list of Donnie's line
files (place 0, 1, 2, ...): the sum runs over the frames of the half named by --half (0: the even places; 1: the odd), and each
shape's MEAN STANDING WEIGHT m is taken from the frames of the OTHER half alone. So MEANW here is read over frames its weights
were not taken from. A shape that stands in the half read and in no frame of the other half has no MEANW row. MADE and MEANW
are sums in memory; no file holds them; they are read to part the further off, and are no plan.
NOT applied: beat floor, caps, eases and the adds of rest that the page lays on a spoken frame. It is a sum, not a draw: it
says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); ap.add_argument('--half', type=int, choices=(0, 1), required=True); g = ap.parse_args()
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
PARTS = 8
def cells(key, mult):
    P1 = P0.copy(); d = np.zeros_like(N0B); d2 = np.zeros_like(N0B); da = np.zeros_like(N0B); nr = np.zeros(len(BX), int)
    for s, b in key:
        w = b / 255 * (scale if s == 'jawOpen' else 1.0); P1 += w * dP[s]
        if s in F: d += w * ROWB[s]; d2 += made(s, b, w); da += w * ROWM[s]; nr += KEEPB[s]
    selB = (skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]
    if not selB.any(): return None
    wanted, _ = wanted_under(P1); wn = wanted[BX][selB]; n = N0B[selB]; q = np.minimum(nr[selB], PARTS - 1)
    o0 = ang(n, wn); o1 = ang(unit(n + d[selB]), wn); o2 = ang(unit(n + d2[selB]), wn); oa = ang(unit(n + da[selB]), wn)
    f1 = o1 > o0 + 10; f2 = o2 > o0 + 10; fa = oa > o0 + 10
    cnt = np.stack([np.bincount(q, minlength=PARTS)] + [np.bincount(q[f], minlength=PARTS) for f in (f1, f2, fa, f1 & f2, f1 & fa)])
    off = np.stack([np.bincount(q, weights=o, minlength=PARTS) for o in (o0, o1, o2, oa)])
    return cnt, off
keys = {}; keysW = {}; files = 0; frames = 0; framesHalf = 0; filesHalf = 0; unknown = set()
for f_ in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f_) == 'index.json': continue
    d_ = json.load(open(f_))
    if d_.get('man') != 'Donnie' or d_.get('kind') != 'line': continue
    files += 1; n = d_['frames']; cu = {}; mine = (files - 1) % 2 == g.half; K = keys if mine else keysW; filesHalf += mine; framesHalf += n * mine
    for k, c in d_['curves'].items():
        if k.startswith('eyeLook'): continue
        if k not in dP: unknown.add(k); continue
        cu[k] = [int(c)] * n if isinstance(c, (int, float)) else list(base64.b64decode(c))
    for i in range(n):
        frames += 1; key = tuple((k, v[i]) for k, v in cu.items() if v[i]); K[key] = K.get(key, 0) + 1
SB = {s: 0 for s in F}; SN = {s: 0 for s in F}
for key, n in keysW.items():
    for s, b in key:
        if s in F: SB[s] += n * b; SN[s] += n
MEANWT = {}; ROWM = {}
for s in F:
    if not SN[s]: ROWM[s] = np.zeros_like(N0B); continue
    m = SB[s] / SN[s] / 255 * (scale if s == 'jawOpen' else 1.0); MEANWT[s] = m
    ws, _ = wanted_under(P0 + m * dP[s]); ROWM[s] = np.where(KEEPB[s][:, None], (ws[BX] - N0B) / m, 0.0)
taken = 0; CN = np.zeros((6, PARTS), np.int64); OF = np.zeros((4, PARTS))
for key, n in keys.items():
    r = cells(key, n)
    if r is None: continue
    taken += n; CN += n * r[0].astype(np.int64); OF += n * r[1]
lab = ['0', '1', '2', '3', '4', '5', '6', '7orMore']; row = lambda v: {lab[q]: int(v[q]) for q in range(PARTS)}
mean = lambda v: {lab[q]: (round(float(v[q] / CN[0][q]), 3) if CN[0][q] else None) for q in range(PARTS)}; moved = int(CN[0].sum())
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames, halfRead=g.half, lineFilesOfTheHalfRead=int(filesHalf), framesOfTheHalfRead=int(framesHalf), differentFacesOfTheOtherHalf=len(keysW),
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rows=SETS[0], rowsNamed=len(SETS[0]), framesThatMoveTheBox=taken, differentFacesRead=len(keys), skinPointsOfTheBox=int(len(BX)),
           movedPointFrames=moved, furtherOffUnderRowsOfWeight1Scaled=int(CN[1].sum()), furtherOffUnderRowsMadeAtTheFramesWeights=int(CN[2].sum()), furtherOffUnderRowsFittedAtTheShapesMeanStandingWeights=int(CN[3].sum()),
           furtherOffScaledAndMade=int(CN[4].sum()), furtherOffScaledAndMeanW=int(CN[5].sum()),
           meanOff=dict(noRows=round(float(OF[0].sum() / moved), 3), scaled=round(float(OF[1].sum() / moved), 3), made=round(float(OF[2].sum() / moved), 3), meanW=round(float(OF[3].sum() / moved), 3)),
           byRowsStandingAtThePointInTheFrame=dict(movedPointFrames=row(CN[0]), furtherOffScaled=row(CN[1]), furtherOffMade=row(CN[2]), furtherOffMeanW=row(CN[3]), furtherOffScaledAndMade=row(CN[4]),
                                                   furtherOffScaledAndMeanW=row(CN[5]), meanOffNoRows=mean(OF[0]), meanOffScaled=mean(OF[1]), meanOffMade=mean(OF[2]), meanOffMeanW=mean(OF[3])),
           meanStandingWeightOfEachShape={s: round(MEANWT[s], 4) for s in SETS[0] if s in MEANWT}, shapesOfTheRowsThatStandInNoFrameOfTheOtherHalf=[s for s in SETS[0] if s not in MEANWT], shapesThatStandInTheHalfReadAndInNoFrameOfTheOtherHalf=sorted({s for key in keys for s, b in key if s in F and s not in MEANWT}),
           rowsMadeInMemory=len(MADE), notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'half', g.half, 'files of it', int(filesHalf), 'frames of it', int(framesHalf), 'files', files, 'frames', frames, 'taken', taken, 'moved', moved, '| made', len(MADE))
print('further off: scaled', out['furtherOffUnderRowsOfWeight1Scaled'], '| made', out['furtherOffUnderRowsMadeAtTheFramesWeights'], '| meanW', out['furtherOffUnderRowsFittedAtTheShapesMeanStandingWeights'], '| scaled and made', out['furtherOffScaledAndMade'], '| scaled and meanW', out['furtherOffScaledAndMeanW'], '| mean off', out['meanOff'])
for k, v in out['byRowsStandingAtThePointInTheFrame'].items(): print(k, list(v.values()))
print('mean standing weights', sorted(out['meanStandingWeightOfEachShape'].items(), key=lambda t: -t[1])[:6], '| stand in the half read and in no frame of the other', out['shapesThatStandInTheHalfReadAndInNoFrameOfTheOtherHalf'])
