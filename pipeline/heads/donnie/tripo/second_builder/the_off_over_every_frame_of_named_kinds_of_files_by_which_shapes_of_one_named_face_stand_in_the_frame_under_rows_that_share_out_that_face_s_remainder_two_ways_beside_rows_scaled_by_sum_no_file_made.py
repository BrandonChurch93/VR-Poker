"""the_off_over_every_frame_of_named_kinds_of_files_by_which_shapes_of_one_named_face_stand_in_the_frame_under_rows_that_share_out_that_face_s_remainder_two_ways_beside_rows_scaled_by_sum_no_file_made.py (second builder; Dec 12, after B7045): a READER BY SUM over EVERY FRAME of the face files of NAMED KINDS, the frames
told apart BY WHICH SHAPES OF THE NAMED FACE STAND IN THE FRAME (a weight over 0 as the file writes it).
NO head file is made, no trial; the only file written is its own record (--out). Run from pipeline/heads/donnie/tripo:
    PYTHONPATH=. python3 -B second_builder/the_off_over_every_frame_of_named_kinds_of_files_by_which_shapes_of_one_named_face_stand_in_the_frame_under_rows_that_share_out_that_face_s_remainder_two_ways_beside_rows_scaled_by_sum_no_file_made.py --root <a tree of the join> --head donnie-head.film.glb --json donnie-head.film.json --rows a,b,c
        --face '{"jawOpen": 0.6, ...}' --name the_joins_laugh --kinds sound,cue --jawscale 1 --out record.json
The same box, rows, shares, frames and counts as my the_off_over_every_frame_of_named_kinds_of_files_under_rows_that_share_out_the_remainder_at_
one_named_face_two_ways_beside_rows_scaled_by_sum_no_file_made.py (8a8cc43aa, unchanged; this is a new file). What is new: each frame is put in a
class named by the shapes of the face, of those with a row, that stand in it (noShapeOfTheFace where none does), and each class holds its frames,
its point-frames moved, its mean off and its point-frames off over 20 degrees under no rows, rows scaled and the rows that share the face's
remainder two ways. It also writes in how many frames read each shape of the file stands. It does not lay what the page lays on such a frame (the
live laugh of src/faces/live.ts, adds of rest, eases); whether the page scales the jaw of these kinds was not read. The sums are in memory; no
file holds them; no plan.
It is a sum, not a draw: it says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); ap.add_argument('--face', required=True); ap.add_argument('--name', required=True); ap.add_argument('--kinds', required=True); ap.add_argument('--jawscale', required=True); g = ap.parse_args(); KINDS = [k for k in g.kinds.split(',') if k]; JS = float(g.jawscale); TIMES = ['byTheSizeOfEachRowsPart', 'evenly']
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
    P1 = P0.copy(); d = np.zeros_like(N0B); dk = [np.zeros_like(N0B) for _ in TIMES]; nr = np.zeros(len(BX), int)
    for s, b in key:
        w = b / 255 * (JS if s == 'jawOpen' else 1.0); P1 += w * dP[s]
        if s in F:
            d += w * ROWB[s]; nr += KEEPB[s]
            for k in range(len(TIMES)): dk[k] += w * ROWK[k][s]
    selB = (skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]
    if not selB.any(): return None
    wanted, _ = wanted_under(P1); wn = wanted[BX][selB]; n = N0B[selB]; q = np.minimum(nr[selB], PARTS - 1)
    o0 = ang(n, wn); o1 = ang(unit(n + d[selB]), wn); ok = [ang(unit(n + x[selB]), wn) for x in dk]
    cnt = np.stack([np.bincount(q, minlength=PARTS), np.bincount(q[o1 > o0 + 10], minlength=PARTS)] + [np.bincount(q[o > o0 + 10], minlength=PARTS) for o in ok])
    off = np.stack([np.bincount(q, weights=o, minlength=PARTS) for o in [o0, o1] + ok])
    ov = np.array([[int((o > 10).sum()) for o in [o0, o1] + ok], [int((o > 20).sum()) for o in [o0, o1] + ok], [int((o < o0 - 10).sum()) for o in [o0, o1] + ok]], np.int64)
    return cnt, off, ov
keys = {}; files = 0; frames = 0; unknown = set(); BYKIND = {}
for f_ in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f_) == 'index.json': continue
    d_ = json.load(open(f_))
    if d_.get('man') != 'Donnie' or d_.get('kind') not in KINDS: continue
    BYKIND[d_['kind']] = BYKIND.get(d_['kind'], 0) + 1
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
given = json.loads(g.face); face = {s: float(w) for s, w in given.items() if s in dP and w}; FS = [s for s in face if s in F]; PF = P0.copy()
for s, w in face.items(): PF += w * dP[s]
selF = (skin & (np.linalg.norm(PF - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]; assert selF.any(), 'the face moves no skin point of the box'
wantedF, _ = wanted_under(PF); wF = wantedF[BX]; dF = np.zeros_like(N0B); nrF = np.zeros(len(BX), int); szF = np.zeros(len(BX)); LEN = {s: np.linalg.norm(ROWB[s], axis=1) for s in FS}
for s in FS: dF += face[s] * ROWB[s]; nrF += KEEPB[s]; szF += face[s] * LEN[s]
shared = selF & (nrF > 0) & (szF > 1e-12); rem = np.where(shared[:, None], wF - N0B - dF, 0.0); ROWK = [dict(ROWB), dict(ROWB)]
for s in FS:
    shA = np.where(KEEPB[s] & shared, face[s] * LEN[s] / np.maximum(szF, 1e-12), 0.0); shB = np.where(KEEPB[s] & shared, 1.0 / np.maximum(nrF, 1), 0.0)
    ROWK[0][s] = ROWB[s] + rem * (shA / face[s])[:, None]; ROWK[1][s] = ROWB[s] + rem * (shB / face[s])[:, None]
def atface(x):
    o = ang(N0B[selF] if x is None else unit(N0B[selF] + x[selF]), wF[selF])
    return dict(pointsTheFaceMoves=int(selF.sum()), meanOffDeg=round(float(o.mean()), 2), offOver10Deg=int((o > 10).sum()), offOver20Deg=int((o > 20).sum()), largestOffDeg=round(float(o.max()), 1))
ATFACE = dict(noRows=atface(None), scaled=atface(dF), remainderShared={TIMES[k]: atface(sum(face[s] * ROWK[k][s] for s in FS)) for k in range(2)})
remLen = np.linalg.norm(rem, axis=1)[shared]; NOFRAME = [s for s in FS if not SN[s]]
GREATEST = {s: dict(scaled=round(float(LEN[s].max()), 3), **{TIMES[k]: round(float(np.linalg.norm(ROWK[k][s], axis=1).max()), 3) for k in range(2)}) for s in FS}
taken = 0; CLS = {}; STAND = {}; CN = np.zeros((2 + len(TIMES), PARTS), np.int64); OF = np.zeros((2 + len(TIMES), PARTS)); OV = np.zeros((3, 2 + len(TIMES)), np.int64)
for key, n in keys.items():
    r = cells(key, n); cl = '+'.join(sorted(s for s, b in key if s in FS)) or 'noShapeOfTheFace'
    c = CLS.setdefault(cl, dict(fr=0, tk=0, mv=0, of=np.zeros(2 + len(TIMES)), o20=np.zeros(2 + len(TIMES), np.int64))); c['fr'] += n
    for s, b in key: STAND[s] = STAND.get(s, 0) + n
    if r is None: continue
    taken += n; CN += n * r[0].astype(np.int64); OF += n * r[1]; OV += n * r[2]
    c['tk'] += n; c['mv'] += n * int(r[0][0].sum()); c['of'] += n * r[1].sum(1); c['o20'] += n * r[2][1]
def clrec(c):
    mo = lambda k: (round(float(c['of'][k] / c['mv']), 3) if c['mv'] else None)
    return dict(framesRead=int(c['fr']), framesThatMoveTheBox=int(c['tk']), movedPointFrames=int(c['mv']), meanOffNoRows=mo(0), meanOffScaled=mo(1), meanOffRemainderShared={TIMES[k]: mo(2 + k) for k in range(len(TIMES))},
                pointFramesOffOver20Degrees=dict(noRows=int(c['o20'][0]), scaled=int(c['o20'][1]), remainderShared={TIMES[k]: int(c['o20'][2 + k]) for k in range(len(TIMES))}))
BYCLASS = {cl: clrec(CLS[cl]) for cl in sorted(CLS, key=lambda x: -CLS[x]['mv'])}
lab = ['0', '1', '2', '3', '4', '5', '6', '7orMore']; row = lambda v: {lab[q]: int(v[q]) for q in range(PARTS)}
mean = lambda v: {lab[q]: (round(float(v[q] / CN[0][q]), 3) if CN[0][q] else None) for q in range(PARTS)}; moved = int(CN[0].sum()); tn = TIMES
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], speechJawScaleOfTheJoin=scale, jawScaleApplied=JS, kindsRead=KINDS, filesReadByKind=BYKIND, filesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rows=SETS[0], rowsNamed=len(SETS[0]), framesThatMoveTheBox=taken, differentFacesRead=len(keys), skinPointsOfTheBox=int(len(BX)),
           movedPointFrames=moved, times=TIMES, furtherOffUnderRowsOfWeight1Scaled=int(CN[1].sum()), furtherOffUnderRowsWithTheFacesRemainderShared={tn[k]: int(CN[2 + k].sum()) for k in range(len(TIMES))},
           meanOffNoRows=round(float(OF[0].sum() / moved), 3), meanOffScaled=round(float(OF[1].sum() / moved), 3), meanOffRemainderShared={tn[k]: round(float(OF[2 + k].sum() / moved), 3) for k in range(len(TIMES))},
           byRowsStandingAtThePointInTheFrame=dict(movedPointFrames=row(CN[0]), furtherOffScaled=row(CN[1]), furtherOffRemainderShared={tn[k]: row(CN[2 + k]) for k in range(len(TIMES))},
                                                   meanOffNoRows=mean(OF[0]), meanOffScaled=mean(OF[1]), meanOffRemainderShared={tn[k]: mean(OF[2 + k]) for k in range(len(TIMES))}),
           pointFramesOffOver10Degrees=dict(noRows=int(OV[0][0]), scaled=int(OV[0][1]), remainderShared={tn[k]: int(OV[0][2 + k]) for k in range(len(TIMES))}),
           pointFramesOffOver20Degrees=dict(noRows=int(OV[1][0]), scaled=int(OV[1][1]), remainderShared={tn[k]: int(OV[1][2 + k]) for k in range(len(TIMES))}),
           pointFramesNearerThanUnderNoRowsByOver10Degrees=dict(scaled=int(OV[2][1]), remainderShared={tn[k]: int(OV[2][2 + k]) for k in range(len(TIMES))}),
           byTheShapesOfTheFaceThatStandInTheFrame=BYCLASS, classesOfFrames=len(BYCLASS), framesReadEachShapeOfTheFileStandsIn={s: int(STAND[s]) for s in sorted(STAND, key=lambda x: -STAND[x])}, face=g.name, shapesOfTheFace=face, shapesOfTheFaceWithARow=FS, shapesOfTheFaceThatStandInNoFrameRead=NOFRAME, pointsOfTheBoxWhereTheRemainderIsShared=int(shared.sum()),
           remainderMeanLength=round(float(remLen.mean()), 4), remainderGreatestLength=round(float(remLen.max()), 4), greatestLengthOfEachOfTheFacesRows=GREATEST, atTheNamedFace=ATFACE, notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', taken, 'moved', moved, '| ways', TIMES)
print('further off: scaled', out['furtherOffUnderRowsOfWeight1Scaled'], '| remainder shared', out['furtherOffUnderRowsWithTheFacesRemainderShared'])
print('mean off: no rows', out['meanOffNoRows'], '| scaled', out['meanOffScaled'], '| remainder shared', out['meanOffRemainderShared'])
print('over 10:', out['pointFramesOffOver10Degrees'])
print('over 20:', out['pointFramesOffOver20Degrees'])
print('nearer by over 10:', out['pointFramesNearerThanUnderNoRowsByOver10Degrees'])
print('at the face:', out['atTheNamedFace'])
print('shared at', out['pointsOfTheBoxWhereTheRemainderIsShared'], 'pts; remainder mean length', out['remainderMeanLength'], 'greatest', out['remainderGreatestLength'], '| in no frame read', NOFRAME, '| by kind', BYKIND, 'jaw scale applied', JS)
print('greatest length of rows:', GREATEST)
print('classes', len(BYCLASS), 'frames', sum(v['framesRead'] for v in BYCLASS.values()), 'moved', sum(v['movedPointFrames'] for v in BYCLASS.values()))
for cl, v in BYCLASS.items(): print(' ', cl, '| frames', v['framesRead'], 'taken', v['framesThatMoveTheBox'], 'moved', v['movedPointFrames'], '| mean off', v['meanOffNoRows'], v['meanOffScaled'], v['meanOffRemainderShared'], '| over 20', v['pointFramesOffOver20Degrees'])
print('frames each shape stands in:', out['framesReadEachShapeOfTheFileStandsIn'])
