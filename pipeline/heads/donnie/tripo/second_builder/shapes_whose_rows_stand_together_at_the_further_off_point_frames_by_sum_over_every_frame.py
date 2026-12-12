#!/usr/bin/env python3
"""shapes_whose_rows_stand_together_at_the_further_off_point_frames_by_sum_over_every_frame.py (second builder; Dec 12, after B6879):
a READER BY SUM over line files. NO head file is made, no trial; the only file written is its own record (--out). Run from the
folder above:

    PYTHONPATH=. python3 -B second_builder/shapes_whose_rows_stand_together_at_the_further_off_point_frames_by_sum_over_every_frame.py \\
        --root TREE --head TIER.glb --json TIER.json --rows a,b,c [--top 20] [--box=..] --out O.json

A NEW FILE; no reader of mine is changed. Its sum, its frames and its meaning of FURTHER OFF (off under the set is over the off
with no rows by more than 10 degrees) are my further_off_point_frames_by_how_many_shapes_with_a_row_move_the_point_by_sum_over_
every_frame.py's (ed8ed7892; the lines down to the set are copied; ONE set here). ADDED: a shape STANDS WITH A ROW at a moved
point of a frame when its byte in the frame is not 0 and the set gives it a row at that point. Per shape it counts the moved
point-frames where it stands with a row and, of those, the further off. Per TWO shapes it counts the moved point-frames where
both stand with a row and, of those, the further off. It lists every shape, and the --top twos by further-off point-frames
(with the further off in each 1,000 of the two's own moved point-frames). A further-off point-frame with three rows is counted
under each of its three twos; the twos' counts do not add to the whole. NOT applied: beat floor, caps, eases and the adds of
rest that the page lays on a spoken frame. It is a sum, not a draw: it says nothing of a px, supposes no cause, judges nothing
and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows', required=True); ap.add_argument('--top', type=int, default=20); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); g = ap.parse_args()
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
F = set(SETS[0])
def cells(sh):
    P1 = P0.copy(); d = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * dP[s]
        if s in F: d += w * ROW[s]
    sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    if not sel.any(): return 0, 0, {}, {}
    wanted, _ = wanted_under(P1); o0 = ang(N0[sel], wanted[sel]); sd = N0 + d; sd /= np.maximum(np.linalg.norm(sd, axis=1, keepdims=True), 1e-12); f = ang(sd[sel], wanted[sel]) > o0 + 10
    ks = [(s, KEEP[s][sel]) for s, _ in sh if s in F]; ks = [(s, k) for s, k in ks if k.any()]; one = {}; two = {}
    for a, (s, k) in enumerate(ks):
        one[s] = (int(k.sum()), int((k & f).sum()))
        for t, k2 in ks[a + 1:]:
            b = k & k2; nb = int(b.sum())
            if nb: two[tuple(sorted((s, t)))] = (nb, int((b & f).sum()))
    return int(sel.sum()), int(f.sum()), one, two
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
taken = 0; moved = 0; further = 0; ONE = {}; TWO = {}
for key, n in keys.items():
    m_, f_n, one, two = cells([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key])
    if m_ == 0: continue
    taken += n; moved += n * m_; further += n * f_n
    for s, (x, y) in one.items(): v = ONE.setdefault(s, [0, 0]); v[0] += n * x; v[1] += n * y
    for p, (x, y) in two.items(): v = TWO.setdefault(p, [0, 0]); v[0] += n * x; v[1] += n * y
per = lambda v: round(1000 * v[1] / v[0], 1) if v[0] else None
shapes = [dict(shape=s, movedPointFramesWhereItStandsWithARow=v[0], furtherOffOfThose=v[1], furtherOffInEach1000=per(v)) for s, v in sorted(ONE.items(), key=lambda kv: -kv[1][1])]
twos = [dict(shapes=list(p), movedPointFramesWhereBothStandWithARow=v[0], furtherOffOfThose=v[1], furtherOffInEach1000=per(v)) for p, v in sorted(TWO.items(), key=lambda kv: -kv[1][1])]
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rows=SETS[0], rowsNamed=len(SETS[0]), framesThatMoveTheBox=taken, differentFacesRead=len(keys), movedPointFrames=moved, furtherOffPointFrames=further,
           shapesByFurtherOff=shapes, twosOfShapesRead=len(twos), theTwosWithTheMostFurtherOff=twos[:g.top],
           notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', taken, 'moved', moved, 'further off', further, 'twos', len(twos))
for r in shapes[:10]: print(' ', r['shape'], r['movedPointFramesWhereItStandsWithARow'], r['furtherOffOfThose'], r['furtherOffInEach1000'])
for r in twos[:10]: print(' ', '+'.join(r['shapes']), r['movedPointFramesWhereBothStandWithARow'], r['furtherOffOfThose'], r['furtherOffInEach1000'])
