#!/usr/bin/env python3
"""further_off_point_frames_by_the_summed_weight_of_the_rows_at_the_point_by_sum_over_every_frame.py (second builder; Dec 12, after
B6879): a READER BY SUM over line files. NO head file is made, no trial; the only file written is its own record (--out). Run
from the folder above:

    PYTHONPATH=. python3 -B second_builder/further_off_point_frames_by_the_summed_weight_of_the_rows_at_the_point_by_sum_over_every_frame.py \\
        --root TREE --head TIER.glb --json TIER.json --rows-first a,b --rows-second a,b,c --rows-third a,b,c,d [--box=..] --out O.json

A NEW FILE; no reader of mine is changed. Its sum, its frames and its meaning of FURTHER OFF (off under the set is over the off
with no rows by more than 10 degrees) are my further_off_point_frames_by_how_many_shapes_with_a_row_move_the_point_by_sum_over_
every_frame.py's (ed8ed7892; the lines down to the sets are copied). ADDED: for each moved point of a frame and each set it
takes the SUMMED WEIGHT at the point: the frame's weights (byte over 255; jawOpen times the jaw's scale) added over the shapes
of the set that hold a row AT THAT POINT. It puts the point-frame in a class by that sum: none (no row at the point); over 0
to 0.5; over 0.5 to 1; over 1 to 1.5; over 1.5. Per class it counts the moved point-frames, the further off, and the further
off where the summed rows turn the stored normal over 10 degrees more than wanted (as my turn_by_sum_beside_turn_wanted reader,
15d6c5c89). NOT applied: beat floor, caps, eases and the adds of rest that the page lays on a spoken frame. It is a sum, not a
draw: it says nothing of a px, supposes no cause, judges nothing and calls nothing MET."""
import argparse, base64, glob, hashlib, json, os, re, numpy as np, glbio, glbedit
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); ap.add_argument('--head', required=True); ap.add_argument('--json', required=True)
ap.add_argument('--rows-first', required=True); ap.add_argument('--rows-second', required=True); ap.add_argument('--rows-third', required=True); ap.add_argument('--box', default='-45,-110,45,-70'); ap.add_argument('--out', required=True); g = ap.parse_args()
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
SETS = [[s for s in v.split(',') if s] for v in (g.rows_first, g.rows_second, g.rows_third)]
for F in SETS:
    for s in F: assert s in dP, 'no shape of the file: ' + s
MV = {s: np.linalg.norm(dP[s], axis=1) > 1e-9 for s in dP}; ROW = {}; KEEP = {}
for s in sorted(set(sum(SETS, []))):
    ws, ns = wanted_under(P0 + dP[s]); KEEP[s] = skin & MV[s] & (ang(n0, ns) > 5); ROW[s] = np.where(KEEP[s][:, None], ws - N0, 0.0)
FS = [set(F) for F in SETS]; Z = np.zeros((3, 3, 5), np.int64)
def cells(sh):
    P1 = P0.copy()
    for s, w in sh: P1 += w * dP[s]
    sel = skin & (np.linalg.norm(P1 - P0, axis=1) * 1000 >= 0.05) & inbox
    if not sel.any(): return Z
    wanted, _ = wanted_under(P1); o0 = ang(N0[sel], wanted[sel]); out = np.zeros((3, 3, 5), np.int64)
    for j, F in enumerate(FS):
        d = np.zeros_like(N0); sw = np.zeros(len(P0))
        for s, w in sh:
            if s in F: d += w * ROW[s]; sw += w * KEEP[s]
        sd = N0 + d; sd /= np.maximum(np.linalg.norm(sd, axis=1, keepdims=True), 1e-12); o1 = ang(sd[sel], wanted[sel]); ts = ang(N0[sel], sd[sel]); f = o1 > o0 + 10; v = sw[sel]
        cls = np.where(v <= 0, 0, np.where(v <= 0.5, 1, np.where(v <= 1.0, 2, np.where(v <= 1.5, 3, 4))))
        for q, mask in enumerate((np.ones(len(o0), bool), f, f & (ts > o0 + 10))): out[j, q] = np.bincount(cls[mask], minlength=5)
    return out
cache = {}; tot = np.zeros((3, 3, 5), np.int64); files = 0; frames = 0; taken = 0; unknown = set()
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
        if r[0, 0].sum() > 0: taken += 1; tot += r
CN = ['none', 'over 0 to 0.5', 'over 0.5 to 1', 'over 1 to 1.5', 'over 1.5']; QN = ['movedPointFrames', 'furtherOffByOver10', 'furtherOffWhereTheSumTurnsOver10DegMoreThanWanted']
def table(j):
    rows = [dict(summedWeightOfTheRowsAtThePoint=CN[c], **{QN[q]: int(tot[j, q, c]) for q in range(3)}, furtherOffInEach1000Moved=round(1000 * tot[j, 1, c] / tot[j, 0, c], 1) if tot[j, 0, c] else None) for c in range(5)]
    return dict(rows=SETS[j], rowsNamed=len(SETS[j]), sums={QN[q]: int(tot[j, q].sum()) for q in range(3)}, byClass=rows)
out = dict(tool=os.path.basename(__file__), firstLine='A SUM IN MEMORY; no head file made; it calls nothing MET', root=g.root, head=os.path.basename(g.head),
           headSha256=hashlib.sha256(open(g.head, 'rb').read()).hexdigest(), boxMm=[x0, y0, x1, y1], jawScale=scale, lineFilesRead=files, framesRead=frames,
           curvesNamedThatAreNoShapeOfTheFile=sorted(unknown), framesThatMoveTheBox=taken, differentFacesRead=len(cache), first=table(0), second=table(1), third=table(2),
           notApplied='beat floor, caps, eases and the adds of rest that the page lays on a spoken frame')
json.dump(out, open(g.out, 'w'), indent=1)
print(out['headSha256'][:8], 'files', files, 'frames', frames, 'taken', taken)
for nm in ('first', 'second', 'third'):
    t = out[nm]; print(nm, t['rowsNamed'], json.dumps(t['sums']))
    for r in t['byClass']: print('  ', r['summedWeightOfTheRowsAtThePoint'], '|', r['movedPointFrames'], r['furtherOffByOver10'], r['furtherOffWhereTheSumTurnsOver10DegMoreThanWanted'], r['furtherOffInEach1000Moved'])
