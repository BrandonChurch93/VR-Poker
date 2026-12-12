"""which_shapes_row_holds_the_greatest_turn_at_weight_1_where_it_is_90_or_more_at_the_further_off_point_frames_and_at_what_byte_by_sum_over_every_frame.py (second builder; Dec 12, after B6945): a
READER BY SUM over line files. NO head file is made, no trial; the only file written is its own record (--out). Run from
pipeline/heads/donnie/tripo:
    PYTHONPATH=. python3 -B second_builder/which_shapes_row_holds_the_greatest_turn_at_weight_1_where_it_is_90_or_more_at_the_further_off_point_frames_and_at_what_byte_by_sum_over_every_frame.py \\
        --root <a tree of the join> --head donnie-head.film.glb --json donnie-head.film.json --rows a,b,c --out record.json
The same sums as my further_off_point_frames_that_stay_and_those_that_do_not_by_the_greatest_turn_at_weight_1_of_a_row_standing_
there_by_sum_over_every_frame.py (d664b047d, unchanged; this is a new file): a point-frame is FURTHER OFF when the off under the
named shapes' rows of weight 1 scaled is over the off under no rows by more than 10 degrees; it STAYS when the same holds under
rows made at the frame's own weights and added; a row's TURN AT WEIGHT 1 at a point is the angle between the point's stored
normal and that normal with the shape's row of weight 1 added and made unit again; the GREATEST turn is taken among the rows that
stand at the point in the frame. This reader also says, where the greatest turn is 90 degrees or more, WHICH shape's row holds it
(the first in the frame's order where two are equal) and at what BYTE that shape stands in the frame (1 to 64, 65 to 128, 129 to
192, 193 to 255): moved point-frames, further off that stay, further off that do not, for each shape and each quarter of bytes.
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
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-12)
KEEPB = {s: KEEP[s][BX] for s in F}; TURNB = {s: np.where(KEEPB[s], ang(N0B, unit(N0B + ROW[s][BX])), 0.0) for s in F}
EDGES = [15, 30, 45, 60, 90]; LABELS = ['no row stands', 'under 15', '15 to 30', '30 to 45', '45 to 60', '60 to 90', '90 and over']
BIN = {l: np.zeros(7, np.int64) for l in ('moved', 'stay', 'not')}
SH = {}; QUARTERS = ['1 to 64', '65 to 128', '129 to 192', '193 to 255']; BYTE = {l: np.zeros(4, np.int64) for l in ('moved', 'stay', 'not')}
def made(s, b, w):
    r = MADE.get((s, b))
    if r is None:
        ws, _ = wanted_under(P0 + w * dP[s]); r = np.where(KEEP[s][BX][:, None], ws[BX] - N0B, 0.0).astype(np.float32); MADE[(s, b)] = r
    return r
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
    nsel = int(selB.sum()); mx = np.zeros(nsel); has = np.zeros(nsel, bool); who = np.full(nsel, -1)
    for j, (s, b) in enumerate(key):
        if s in F:
            k = KEEPB[s][selB]; has |= k; t = np.where(k, TURNB[s][selB], 0.0); up = t > mx; who[up] = j; mx = np.maximum(mx, t)
    over = mx >= 90
    if over.any():
        for j, (s, b) in enumerate(key):
            mj = over & (who == j); c = int(mj.sum())
            if not c: continue
            cs = int((mj & st).sum()); cn = int((mj & ns).sum()); q = (b - 1) // 64; r = SH.setdefault(s, [0, 0, 0])
            r[0] += mult * c; r[1] += mult * cs; r[2] += mult * cn; BYTE['moved'][q] += mult * c; BYTE['stay'][q] += mult * cs; BYTE['not'][q] += mult * cn
    bi = np.where(has, 1 + np.digitize(mx, EDGES), 0)
    BIN['moved'] += mult * np.bincount(bi, minlength=7); BIN['stay'] += mult * np.bincount(bi[st], minlength=7); BIN['not'] += mult * np.bincount(bi[ns], minlength=7)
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
BY = [dict(greatestTurnAtWeight1Degrees=LABELS[q], movedPointFrames=int(BIN['moved'][q]), furtherOffThatStay=int(BIN['stay'][q]), furtherOffThatDoNotStay=int(BIN['not'][q]),
           furtherOffInEach1000Moved=round(1000 * float(BIN['stay'][q] + BIN['not'][q]) / float(BIN['moved'][q]), 2) if BIN['moved'][q] else None,
           thoseThatStayInEach100FurtherOff=round(100 * float(BIN['stay'][q]) / float(BIN['stay'][q] + BIN['not'][q]), 1) if BIN['stay'][q] + BIN['not'][q] else None) for q in range(7)]
HOLDERS = [dict(shape=s, movedPointFrames=int(r[0]), furtherOffThatStay=int(r[1]), furtherOffThatDoNotStay=int(r[2]), furtherOffInEach1000Moved=round(1000 * (r[1] + r[2]) / r[0], 2))
           for s, r in sorted(SH.items(), key=lambda kv: -(kv[1][1] + kv[1][2]))]
FO90 = int(BIN['stay'][6] + BIN['not'][6]); _c = np.cumsum([h['furtherOffThatStay'] + h['furtherOffThatDoNotStay'] for h in HOLDERS])
SHAPESHOLDINGHALF = int(np.searchsorted(_c, FO90 / 2) + 1) if FO90 else 0; SHAPESHOLDINGNINETENTHS = int(np.searchsorted(_c, FO90 * 0.9) + 1) if FO90 else 0
BYBYTE = [dict(byteOfTheShapeHoldingTheGreatestTurn=QUARTERS[q], movedPointFrames=int(BYTE['moved'][q]), furtherOffThatStay=int(BYTE['stay'][q]), furtherOffThatDoNotStay=int(BYTE['not'][q]),
               furtherOffInEach1000Moved=round(1000 * float(BYTE['stay'][q] + BYTE['not'][q]) / float(BYTE['moved'][q]), 2) if BYTE['moved'][q] else None) for q in range(4)]
SHAPETURN = {s: dict(pointsOfTheBoxWithItsRow=int(KEEPB[s].sum()), greatestTurnAtWeight1=round(float(TURNB[s].max()), 2), pointsWhereItTurnsOver45=int((TURNB[s] > 45).sum())) for s in sorted(F) if KEEPB[s].any()}
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rows=SETS[0], rowsNamed=len(SETS[0]), framesThatMoveTheBox=taken, differentFacesRead=len(keys), movedPointFrames=moved,
           furtherOffUnderRowsOfWeight1Scaled=fo1, ofThoseStillFurtherOffUnderRowsMadeAtTheFramesWeights=stay, ofThoseNotFurtherOffUnderRowsMadeAtTheFramesWeights=fo1 - stay,
           furtherOffUnderRowsMadeAtTheFramesWeights=fo2, meanOffNoRows=round(a0 / moved, 3), meanOffRowsOfWeight1Scaled=round(a1 / moved, 3), meanOffRowsMadeAtTheFramesWeights=round(a2 / moved, 3),
           skinPointsOfTheBox=int(len(BX)), byTheGreatestTurnAtWeight1OfARowStandingThere=BY, whereTheGreatestTurnIs90OrMoreByTheShapeWhoseRowHoldsIt=HOLDERS, furtherOffWhereTheGreatestTurnIs90OrMore=FO90,
           shapesThatHoldHalfOfThose=SHAPESHOLDINGHALF, shapesThatHoldNineTenthsOfThose=SHAPESHOLDINGNINETENTHS, whereTheGreatestTurnIs90OrMoreByTheByteOfTheShapeHoldingIt=BYBYTE, eachShapesRowInTheBox=SHAPETURN,
           rowsMadeInMemory=len(MADE), notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', taken, 'moved', moved, '| further off scaled', fo1, 'stay', stay, 'not', fo1 - stay, '| further off made', fo2, '| mean off', out['meanOffNoRows'], out['meanOffRowsOfWeight1Scaled'], out['meanOffRowsMadeAtTheFramesWeights'], '| made', len(MADE))
assert int(BIN['stay'].sum()) == stay and int(BIN['not'].sum()) == fo1 - stay and int(BIN['moved'].sum()) == moved, 'the parts do not add to the counts'
for r in BY: print(r['greatestTurnAtWeight1Degrees'], '| moved', r['movedPointFrames'], '| stay', r['furtherOffThatStay'], '| not', r['furtherOffThatDoNotStay'], '| in 1000 moved', r['furtherOffInEach1000Moved'], '| stay in 100', r['thoseThatStayInEach100FurtherOff'])
assert sum(r[0] for r in SH.values()) == int(BIN['moved'][6]) and sum(r[1] for r in SH.values()) == int(BIN['stay'][6]) and sum(r[2] for r in SH.values()) == int(BIN['not'][6]), 'the shapes do not add to the part of 90 and over'
assert int(BYTE['moved'].sum()) == int(BIN['moved'][6]) and int(BYTE['stay'].sum()) == int(BIN['stay'][6]) and int(BYTE['not'].sum()) == int(BIN['not'][6]), 'the bytes do not add to the part of 90 and over'
print('90 and over: further off', FO90, '| shapes holding any', sum(1 for h in HOLDERS if h['furtherOffThatStay'] + h['furtherOffThatDoNotStay']), 'of', len(HOLDERS), '| hold half', SHAPESHOLDINGHALF, '| nine tenths', SHAPESHOLDINGNINETENTHS)
for h in HOLDERS[:10]: print(h['shape'], '| moved', h['movedPointFrames'], '| stay', h['furtherOffThatStay'], '| not', h['furtherOffThatDoNotStay'], '| in 1000 moved', h['furtherOffInEach1000Moved'])
for r in BYBYTE: print('byte', r['byteOfTheShapeHoldingTheGreatestTurn'], '| moved', r['movedPointFrames'], '| stay', r['furtherOffThatStay'], '| not', r['furtherOffThatDoNotStay'], '| in 1000 moved', r['furtherOffInEach1000Moved'])
