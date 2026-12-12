"""the_off_at_named_parts_of_one_named_face_under_rows_scaled_rows_made_and_rows_that_share_out_the_whole_face_s_remainder_two_ways_by_sum_no_file_made.py (second builder; Dec 12, after B6945): a READER BY SUM at PARTS OF ONE NAMED FACE.
NO head file is made, no trial; the only file written is its own record (--out). Run from pipeline/heads/donnie/tripo:
    PYTHONPATH=. python3 -B second_builder/the_off_at_named_parts_of_one_named_face_under_rows_scaled_rows_made_and_rows_that_share_out_the_whole_face_s_remainder_two_ways_by_sum_no_file_made.py --root <a tree of the join> --head donnie-head.film.glb --json donnie-head.film.json --rows a,b,c
        --face '{"jawOpen": 0.5, ...}' --name his_laughs_peak --parts 0.25,0.5,0.75,1 --out record.json
The same box, rows and shares as my the_off_over_every_frame_under_rows_that_share_out_the_remainder_at_one_named_face_two_ways_beside_rows_
scaled_by_sum_no_file_made.py (33b53df28, unchanged; this is a new file). It reads no frame of any line. For each named part t it takes the
face with EVERY weight of the named face times t (t = 1 is the named face) and says, at the skin points of the box that this face moves, the
off under no rows, under SCALED's rows, under rows MADE at each shape's own weight in this face, and under the two sets of rows that share
out the WHOLE named face's remainder (by the size of each row's part; evenly). The sums are in memory; no file holds them; no plan.
It is a sum, not a draw: it says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); ap.add_argument('--face', required=True); ap.add_argument('--name', required=True); ap.add_argument('--parts', required=True); g = ap.parse_args(); PARTS_T = [float(v) for v in g.parts.split(',')]; TIMES = ['byTheSizeOfEachRowsPart', 'evenly']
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
given = json.loads(g.face); face = {s: float(w) for s, w in given.items() if s in dP and w}; FS = [s for s in face if s in F]; PF = P0.copy()
for s, w in face.items(): PF += w * dP[s]
selF = (skin & (np.linalg.norm(PF - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]; assert selF.any(), 'the face moves no skin point of the box'
wantedF, _ = wanted_under(PF); wF = wantedF[BX]; dF = np.zeros_like(N0B); nrF = np.zeros(len(BX), int); szF = np.zeros(len(BX)); LEN = {s: np.linalg.norm(ROWB[s], axis=1) for s in FS}
for s in FS: dF += face[s] * ROWB[s]; nrF += KEEPB[s]; szF += face[s] * LEN[s]
shared = selF & (nrF > 0) & (szF > 1e-12); rem = np.where(shared[:, None], wF - N0B - dF, 0.0); ROWK = [dict(ROWB), dict(ROWB)]
for s in FS:
    shA = np.where(KEEPB[s] & shared, face[s] * LEN[s] / np.maximum(szF, 1e-12), 0.0); shB = np.where(KEEPB[s] & shared, 1.0 / np.maximum(nrF, 1), 0.0)
    ROWK[0][s] = ROWB[s] + rem * (shA / face[s])[:, None]; ROWK[1][s] = ROWB[s] + rem * (shB / face[s])[:, None]
def said(o):
    return dict(pointsTheFaceMoves=int(len(o)), meanOffDeg=round(float(o.mean()), 2), offOver10Deg=int((o > 10).sum()), offOver20Deg=int((o > 20).sum()), offOver20In100=round(float(100.0 * (o > 20).sum() / len(o)), 1), largestOffDeg=round(float(o.max()), 1))
parts = {}
for t in PARTS_T:
    P1 = P0.copy(); d = np.zeros_like(N0B); dm = np.zeros_like(N0B); da = np.zeros_like(N0B); db = np.zeros_like(N0B)
    for s, w in face.items():
        P1 += t * w * dP[s]
        if s not in F: continue
        d += t * w * ROWB[s]; da += t * w * ROWK[0][s]; db += t * w * ROWK[1][s]; wsm, _ = wanted_under(P0 + t * w * dP[s]); dm += np.where(KEEPB[s][:, None], wsm[BX] - N0B, 0.0)
    sel = (skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox)[BX]; assert sel.any(), 'the face moves no skin point of the box at part %g' % t
    wanted, _ = wanted_under(P1); wn = wanted[BX][sel]; n = N0B[sel]; o0 = ang(n, wn)
    parts['%g' % t] = dict(noRows=said(o0), scaled=said(ang(unit(n + d[sel]), wn)), made=said(ang(unit(n + dm[sel]), wn)),
                           remainderShared={TIMES[0]: said(ang(unit(n + da[sel]), wn)), TIMES[1]: said(ang(unit(n + db[sel]), wn))})
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], face=g.name, shapesOfTheFace=face, shapesOfTheFaceWithARow=FS, rowsNamed=len(SETS[0]),
           jawScaleAppliedToTheFace=False, noFrameOfALineRead=True, pointsOfTheBoxWhereTheRemainderIsShared=int(shared.sum()), partsOfTheFace=PARTS_T, atEachPartOfTheFace=parts)
json.dump(out, open(g.out, 'w'), indent=1)
line = lambda v: '%d pts mean %s over10 %d over20 %d (%s in 100) largest %s' % (v['pointsTheFaceMoves'], v['meanOffDeg'], v['offOver10Deg'], v['offOver20Deg'], v['offOver20In100'], v['largestOffDeg'])
print(out['headSha256'][:8], g.name, 'face', len(face), 'with a row', len(FS), 'shared at', out['pointsOfTheBoxWhereTheRemainderIsShared'], 'parts', PARTS_T)
for k_, v in parts.items():
    print('part', k_); print('  no rows:', line(v['noRows'])); print('  scaled:', line(v['scaled'])); print('  made:', line(v['made']))
    for w_ in TIMES: print('  shared', w_ + ':', line(v['remainderShared'][w_]))
