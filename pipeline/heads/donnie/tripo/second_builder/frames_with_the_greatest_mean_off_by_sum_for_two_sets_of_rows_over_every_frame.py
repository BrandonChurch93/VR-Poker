#!/usr/bin/env python3
"""frames_with_the_greatest_mean_off_by_sum_for_two_sets_of_rows_over_every_frame.py (second builder; Dec 11, after B6776):
a READER BY SUM. NO head file is made, no trial; the only file written is its own record (--out). Run from the folder above:

    PYTHONPATH=. python3 -B second_builder/frames_with_the_greatest_mean_off_by_sum_for_two_sets_of_rows_over_every_frame.py \\
        --root TREE --head TIER.glb --json TIER.json --rows-first a,b,c --rows-second a,b,c,d [--least-points 100] [--top 20] [--box=..] --out r.json

A NEW FILE; no reader of mine is changed. Its sum is my mean_off_and_points_over_20_and_over_5_by_sum_over_every_frame_for_two_
sets_of_rows.py's (those lines are copied; the frame's bytes are kept beside its sums). ADDED: it sets FRAME beside frame. For
each frame that moves --least-points or more skin points of --box it takes the frame's mean off in degrees with no rows, with
--rows-first and with --rows-second; it counts the frames whose mean with a set of rows is over 5, over 10, and over the frame's
own mean with no rows; it lists the --top frames with the greatest mean off under --rows-second (line file, frame, points moved,
the three means, the frame's shapes and bytes) and, by line file, the mean of its frames' means under --rows-second (the --top
greatest). NOT applied: beat floor, caps, eases and the adds of rest that the page lays on a spoken frame. It is NOT the first
builder's shape_normals.py and reads no row of the gate. It is a sum, not a draw: it says nothing of a px, supposes no cause,
judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows-first', required=True); ap.add_argument('--rows-second', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--least-points', type=int, default=100); ap.add_argument('--top', type=int, default=20); ap.add_argument('--out', required=True); g = ap.parse_args()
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
F1 = [s for s in g.rows_first.split(',') if s]; F2 = [s for s in g.rows_second.split(',') if s]
for s in F1 + F2: assert s in dP, 'no shape of the file: ' + s
ROW = {}; rowsGiven = {}
for s in sorted(set(F1 + F2)):
    ws, ns = wanted_under(P0 + dP[s]); keep = skin & (np.linalg.norm(dP[s], axis=1) > 1e-9) & (ang(n0, ns) > 5)
    ROW[s] = np.where(keep[:, None], ws - N0, 0.0); rowsGiven[s] = int(keep.sum())
def cells(sh):
    P1 = P0.copy(); d1 = np.zeros_like(N0); d2 = np.zeros_like(N0)
    for s, w in sh:
        P1 += w * dP[s]
        if s in F1: d1 += w * ROW[s]
        if s in F2: d2 += w * ROW[s]
    sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    if not sel.any(): return (0,) + (0.0,) * 3 + (0,) * 6
    wanted, _ = wanted_under(P1); s1 = N0 + d1; s1 /= np.maximum(np.linalg.norm(s1, axis=1, keepdims=True), 1e-12); s2 = N0 + d2; s2 /= np.maximum(np.linalg.norm(s2, axis=1, keepdims=True), 1e-12)
    o = [ang(N0[sel], wanted[sel]), ang(s1[sel], wanted[sel]), ang(s2[sel], wanted[sel])]
    return (int(sel.sum()),) + tuple(float(x.sum()) for x in o) + tuple(int((x > 20).sum()) for x in o) + tuple(int((x > 5).sum()) for x in o)
cache = {}; R = []; files = 0; frames = 0; unknown = set()
for f in sorted(glob.glob(os.path.join(g.root, 'public/faces/*.json'))):
    if os.path.basename(f) == 'index.json': continue
    d = json.load(open(f))
    if d.get('man') != 'Donnie' or d.get('kind') != 'line': continue
    files += 1; n = d['frames']; cu = {}
    for k, c in d['curves'].items():
        if k.startswith('eyeLook'): continue
        if k not in dP: unknown.add(k); continue
        cu[k] = [int(c)] * n if isinstance(c, (int, float)) else list(base64.b64decode(c))
    for i in range(n):
        frames += 1; key = tuple((k, v[i]) for k, v in cu.items() if v[i])
        if key not in cache: cache[key] = cells([(k, b / 255 * (scale if k == 'jawOpen' else 1.0)) for k, b in key])
        r = cache[key]
        if r[0] > 0: R.append((d['id'], i) + r + (key,))
n = int(sum(r[2] for r in R)); S = lambda j: float(sum(r[j] for r in R)); Q = [r for r in R if r[2] >= g.least_points]; M = lambda r, j: r[j] / r[2]
cnt = lambda fn: int(sum(1 for r in Q if fn(r))); has = lambda r, p: any(k.startswith(p) for k, _ in r[-1])
Q.sort(key=lambda r: -M(r, 5)); rec = lambda r: dict(lineFile=r[0], frame=r[1], pointsMoved=r[2], meanOffNoRows=round(M(r, 3), 2), meanOffFirst=round(M(r, 4), 2), meanOffSecond=round(M(r, 5), 2), bytes={k: v for k, v in r[-1]})
byf = {}
for r in Q: byf.setdefault(r[0], []).append(M(r, 5))
bf = sorted(((round(sum(v) / len(v), 2), k, len(v)) for k, v in byf.items()), reverse=True)
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), rowsFirst=F1, rowsSecond=F2, framesThatMoveTheBox=len(R), differentFacesRead=len(cache), pointFramesMoved=n,
           meanOffDegOverThePointFramesMoved=dict(noRows=round(S(3) / max(n, 1), 3), first=round(S(4) / max(n, 1), 3), second=round(S(5) / max(n, 1), 3)),
           leastPoints=g.least_points, framesThatMoveLeastPointsOrMore=len(Q),
           framesWhoseMeanOffIsOver5=dict(noRows=cnt(lambda r: M(r, 3) > 5), first=cnt(lambda r: M(r, 4) > 5), second=cnt(lambda r: M(r, 5) > 5)),
           framesWhoseMeanOffIsOver10=dict(noRows=cnt(lambda r: M(r, 3) > 10), first=cnt(lambda r: M(r, 4) > 10), second=cnt(lambda r: M(r, 5) > 10)),
           framesWhoseMeanOffIsOverTheirMeanWithNoRows=dict(first=cnt(lambda r: M(r, 4) > M(r, 3)), second=cnt(lambda r: M(r, 5) > M(r, 3))),
           ofTheFramesOver10UnderTheSecond=dict(withAViseme=cnt(lambda r: M(r, 5) > 10 and has(r, 'viseme_')), withTheSmileOn=cnt(lambda r: M(r, 5) > 10 and has(r, 'mouthSmile'))),
           theFramesWithTheGreatestMeanOffUnderTheSecond=[rec(r) for r in Q[:g.top]],
           theLineFilesWithTheGreatestMeanOfTheirFramesMeansUnderTheSecond=[dict(lineFile=k, mean=m, frames=c) for m, k, c in bf[:g.top]],
           notApplied='beat floor, caps, eases, the adds of rest; not shape_normals.py; no row of the gate read')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'frames', frames, 'move the box', len(R), 'of least points', len(Q), 'mean', out['meanOffDegOverThePointFramesMoved'])
print('over5', out['framesWhoseMeanOffIsOver5'], 'over10', out['framesWhoseMeanOffIsOver10'], 'overNoRows', out['framesWhoseMeanOffIsOverTheirMeanWithNoRows'], out['ofTheFramesOver10UnderTheSecond'])
for r in Q[:3]: print(json.dumps(rec(r)))
print('files', bf[:5])
