"""the_off_at_one_named_face_with_each_shape_s_row_left_out_in_turn_under_rows_scaled_and_rows_made_by_sum_no_file_made.py (second builder; Dec 12, after B6945): a READER BY SUM at ONE NAMED FACE.
NO head file is made, no trial; the only file written is its own record (--out). Run from pipeline/heads/donnie/tripo:
    PYTHONPATH=. python3 -B second_builder/the_off_at_one_named_face_with_each_shape_s_row_left_out_in_turn_under_rows_scaled_and_rows_made_by_sum_no_file_made.py \\\\
        --root <a tree of the join> --head donnie-head.film.glb --json donnie-head.film.json --rows a,b,c --times 1 --knots 0.5,2 \\\\
        --face '{"jawOpen": 0.5, ...}' --name his_laughs_peak --out record.json
The same face, box, rows, sums and parts as my the_off_at_one_named_face_parted_by_which_shapes_rows_stand_at_the_point_under_rows_
scaled_and_rows_made_by_sum_no_file_made.py (68c35a4e3, unchanged; this is a new file). Beside that file's cells it puts, for each
shape of the face that has a row, and for each Left and Right pair of them, the off when that shape's row (that pair's rows) is
LEFT OUT of the sum and every other row stands, under SCALED and under MADE: over all the points the face moves, and at the points
where a row left out stands (there beside the off with every row). The face itself is not changed: what is wanted is the same.
The sums are in memory; no file holds them; no plan.
It is a sum, not a draw: it says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); ap.add_argument('--times', required=True); ap.add_argument('--knots', default='0.5,2'); ap.add_argument('--face', required=True); ap.add_argument('--name', required=True); g = ap.parse_args(); TIMES = [float(v) for v in g.times.split(',')]; LO, HI = [float(v) for v in g.knots.split(',')]; NK = len(TIMES) + 1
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
        for k in range(len(TIMES)): ROWK[k][s] = ROWB[s]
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
given = json.loads(g.face); face = {s: float(w) for s, w in given.items() if s in dP and w}
CS = {}; CM = {}; P1 = P0.copy(); d = np.zeros_like(N0B); dm = np.zeros_like(N0B); dk = [np.zeros_like(N0B) for _ in range(NK)]; nr = np.zeros(len(BX), int)
for s, w in face.items():
    P1 += w * dP[s]
    if s not in F: continue
    nr += KEEPB[s]; CS[s] = w * ROWB[s]; d += CS[s]; wsm, _ = wanted_under(P0 + w * dP[s]); CM[s] = np.where(KEEPB[s][:, None], wsm[BX] - N0B, 0.0); dm += CM[s]
    for k in range(len(TIMES)): dk[k] += w * ROWK[k][s]
    dk[NK - 1] += (min(w, KA[s]) * R1[s] + max(w - KA[s], 0.0) * R2[s]) if s in R1 else w * ROWB[s]
selB = (skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]; assert selB.any(), 'the face moves no skin point of the box'
wanted, _ = wanted_under(P1); wn = wanted[BX][selB]; n = N0B[selB]; o0 = ang(n, wn)
def said(x):
    o = o0 if x is None else ang(unit(n + x[selB]), wn)
    return dict(pointsTheFaceMoves=int(len(o)), meanOffDeg=round(float(o.mean()), 2), offOver10Deg=int((o > 10).sum()), offOver20Deg=int((o > 20).sum()), offOver20In100=round(float(100.0 * (o > 20).sum() / len(o)), 1),
                largestOffDeg=round(float(o.max()), 1), furtherOffThanUnderNoRowsByOver10Deg=int((o > o0 + 10).sum()))
tn = [('%g' % t_) for t_ in TIMES]
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], lineFilesReadForTheMeanStandingWeights=files, framesRead=frames,
           face=g.name, shapesOfTheFace=face, shapesNamedThatAreNoShapeOfTheFile=sorted(s for s in given if s not in dP), jawScaleAppliedToTheFace=False,
           rowsNamed=len(SETS[0]), shapesOfTheFaceWithARow=[s for s in face if s in F], shapesOfTheFaceThatStandInNoLineFrameAndCarryScaledsRow=[s for s in face if s in F and s not in MEANWT],
           meanStandingWeightOfTheFacesShapes={s: round(MEANWT[s], 4) for s in face if s in MEANWT}, times=TIMES, knotsTimesTheMean=[LO, HI],
           knotsOfTheFacesShapes={s: [round(KA[s], 4), round(KB[s], 4)] for s in face if s in KA}, shapesOfTheFaceWhoseWeightWasHeldTo1AtTimes={(tn + ['twoRows'])[k]: sorted(s for s in HELD[k] if s in face) for k in range(NK)},
           inTheBox=dict(noRows=said(None), scaled=said(d), made=said(dm), oneRowFittedAtTimes={tn[k]: said(dk[k]) for k in range(len(TIMES))}, twoRows=said(dk[NK - 1])))
q = np.minimum(nr[selB], 4); lab = ['0', '1', '2', '3', '4orMore']
def part(x):
    o = o0 if x is None else ang(unit(n + x[selB]), wn)
    return {lab[p]: dict(points=int((q == p).sum()), meanOffDeg=(round(float(o[q == p].mean()), 2) if (q == p).any() else None), offOver10Deg=int((o[q == p] > 10).sum()), offOver20Deg=int((o[q == p] > 20).sum())) for p in range(5)}
out['byRowsStandingAtThePoint'] = dict(noRows=part(None), scaled=part(d), made=part(dm), twoRows=part(dk[NK - 1]))
KS = [s for s in face if s in F]; M = np.stack([KEEPB[s][selB] for s in KS], 1); oS = ang(unit(n + d[selB]), wn); oM = ang(unit(n + dm[selB]), wn); sets = {}
for i_ in range(len(M)):
    key_ = '+'.join(KS[j] for j in range(len(KS)) if M[i_, j]) or 'none'; e = sets.setdefault(key_, [0, 0.0, 0.0, 0.0, 0, 0, int(M[i_].sum())])
    e[0] += 1; e[1] += float(o0[i_]); e[2] += float(oS[i_]); e[3] += float(oM[i_]); e[4] += int(oS[i_] > 20); e[5] += int(oM[i_] > 20)
out['byTheSetOfShapesWhoseRowsStandAtThePoint'] = [dict(shapes=k_, rows=e[6], points=e[0], meanOffNoRows=round(e[1] / e[0], 2), meanOffScaled=round(e[2] / e[0], 2), meanOffMade=round(e[3] / e[0], 2), over20Scaled=e[4], over20Made=e[5])
                                                   for k_, e in sorted(sets.items(), key=lambda kv: (-kv[1][0], kv[0]))]
out['pointsWhereEachShapesRowStands'] = {KS[j]: dict(inAll=int(M[:, j].sum()), where4OrMoreRowsStand=int(M[q >= 4, j].sum())) for j in range(len(KS))}
GR = [[s_] for s_ in KS] + [[s_, s_[:-4] + 'Right'] for s_ in KS if s_.endswith('Left') and s_[:-4] + 'Right' in KS]; left = {}
for G in GR:
    st = np.zeros(len(n), bool); xs = d.copy(); xm = dm.copy()
    for s_ in G: st |= KEEPB[s_][selB]; xs -= CS[s_]; xm -= CM[s_]
    oS2 = ang(unit(n + xs[selB]), wn); oM2 = ang(unit(n + xm[selB]), wn); mean_ = lambda o_: (round(float(o_[st].mean()), 2) if st.any() else None)
    left['+'.join(G)] = dict(meanOffScaled=round(float(oS2.mean()), 2), over20Scaled=int((oS2 > 20).sum()), meanOffMade=round(float(oM2.mean()), 2), over20Made=int((oM2 > 20).sum()),
                             atThePointsWhereARowLeftOutStands=dict(points=int(st.sum()), meanOffScaledWithEveryRow=mean_(oS), meanOffScaledLeftOut=mean_(oS2), over20ScaledWithEveryRow=int((oS[st] > 20).sum()), over20ScaledLeftOut=int((oS2[st] > 20).sum()),
                                                                    meanOffMadeWithEveryRow=mean_(oM), meanOffMadeLeftOut=mean_(oM2), over20MadeWithEveryRow=int((oM[st] > 20).sum()), over20MadeLeftOut=int((oM2[st] > 20).sum()), meanOffNoRows=mean_(o0)))
out['withTheRowsOfTheseLeftOut'] = left
json.dump(out, open(g.out, 'w'), indent=1)
b = out['inTheBox']; line = lambda v: '%d pts mean %s over10 %d over20 %d (%s in 100) further %d' % (v['pointsTheFaceMoves'], v['meanOffDeg'], v['offOver10Deg'], v['offOver20Deg'], v['offOver20In100'], v['furtherOffThanUnderNoRowsByOver10Deg'])
print(out['headSha256'][:8], g.name, 'face', len(face), 'with a row', len(out['shapesOfTheFaceWithARow']), 'no mean', out['shapesOfTheFaceThatStandInNoLineFrameAndCarryScaledsRow'], 'not of the file', out['shapesNamedThatAreNoShapeOfTheFile'])
print('no rows:', line(b['noRows'])); print('scaled:', line(b['scaled'])); print('made:', line(b['made']))
for k in tn: print('one row at', k + ':', line(b['oneRowFittedAtTimes'][k]))
print('two rows:', line(b['twoRows']))
bp = out['byRowsStandingAtThePoint']
for k_ in ['noRows', 'scaled', 'made', 'twoRows']: print('by rows standing,', k_ + ':', ' | '.join('%s: %d pts mean %s over10 %d over20 %d' % (p, v['points'], v['meanOffDeg'], v['offOver10Deg'], v['offOver20Deg']) for p, v in bp[k_].items()))
print('sets:', len(out['byTheSetOfShapesWhoseRowsStandAtThePoint']))
for e in out['byTheSetOfShapesWhoseRowsStandAtThePoint'][:14]: print(' ', e['points'], 'pts rows', e['rows'], 'none', e['meanOffNoRows'], 'scaled', e['meanOffScaled'], 'made', e['meanOffMade'], 'over20', e['over20Scaled'], e['over20Made'], e['shapes'])
print('each shape:', out['pointsWhereEachShapesRowStands'])
print('left out:')
for k_, v in left.items():
    p = v['atThePointsWhereARowLeftOutStands']; print(' ', k_, '| all: scaled', v['meanOffScaled'], v['over20Scaled'], 'made', v['meanOffMade'], v['over20Made'], '| where it stands:', p['points'], 'pts none', p['meanOffNoRows'], 'scaled', p['meanOffScaledWithEveryRow'], '->', p['meanOffScaledLeftOut'], 'over20', p['over20ScaledWithEveryRow'], '->', p['over20ScaledLeftOut'], 'made', p['meanOffMadeWithEveryRow'], '->', p['meanOffMadeLeftOut'], 'over20', p['over20MadeWithEveryRow'], '->', p['over20MadeLeftOut'])
