#!/usr/bin/env python3
"""corner_slit_close.py: a TRIAL TOOL (B4327 (4)). It writes a trial film head file in which the skin beside the picture-right mouth
corner (his left, +x) goes with the corner under mouthSmileLeft, so that the skin's own edge does not stand open there at the laugh's
hold. It changes ONE thing: the POSITION of the shape mouthSmileLeft at the skin's points near that corner. No rest point, no
normal, no other shape, no eyeball point and no picture changes (the shape is a sparse list; its values are written over in place); the trial is never written into the repo by this tool.

    python3 -B second_builder/corner_slit_close.py --in RAW.film.glb --fitted FITTED.glb --out TRIAL.glb [--radius 6] [--lift 1.0]
        [--reach 2.5] --report r.json

WHY: corner_slit_by_points.py on the fitted film file 2da45963 (of ecafd11e): at the hold the skin's edge stands open 1.46, 1.51,
1.55, 1.08 mm at 0.5, 1, 1.5, 2 mm inside the picture-right corner (0.42, 0.76, 0.82, 0.13 at rest; 0.36, 0.47, 0.52, 0.05 at
picture left at the hold), and through it the page shows 12 px of the mouth's piece. By points the cause is the shape itself: under
mouthSmileLeft the lower edge's points by the corner go 0.5 to 1.0 mm farther out (x) and 0.4 mm less up (y) than the upper
edge's, so the lower lip's end slides out under the upper's.
WHAT IT DOES, in mm at the shape's weight 1, c the corner (the point of greatest rest x on the loop where the lips' skin ends, read
on --fitted, a file fitted from --in by the join's fit; found in --in by its rest place), dc its mouthSmileLeft:
  1. WITH THE CORNER: every point of the draw head within --radius of c (rest places) takes s(1 - dist/radius) of the way from its
     own mouthSmileLeft to dc (s the smooth step 3t^2 - 2t^3): by the corner the skin moves as one piece and keeps its rest shape.
  2. THE LOWER EDGE UP: the points nearer the loop's lower chain (its 11 points next to c) than its upper chain, 0.2 mm or more
     inside c in x (full from 0.8 mm, fading from 3 to 6 mm inside), within --reach of the lower chain, take + --lift in y times
     s(1 - dist to the lower chain/reach).
The report says how many points moved, the most a point moves, and that every other accessor's bytes stand as they were."""
import argparse, collections, hashlib, json, os, sys
import numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import glbio
ap = argparse.ArgumentParser(); ap.add_argument('--in', dest='inp', required=True); ap.add_argument('--fitted', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report', required=True)
ap.add_argument('--radius', type=float, default=6.0); ap.add_argument('--lift', type=float, default=1.0); ap.add_argument('--reach', type=float, default=2.5); a = ap.parse_args()
for p in (a.inp, a.fitted, a.out): assert '/references/' not in os.path.abspath(p)
assert '/VR-Poker/' not in os.path.abspath(a.out), 'a trial is not written into the repo'
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); s = lambda t: t * t * (3 - 2 * t)
def head(glb):
    J, B = glbio.load(glb); m = [m for m in J['meshes'] if m['name'] == 'head'][0]; pr = m['primitives'][0]; return J, B, m, pr
J, B, m, pr = head(a.fitted); rest = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float) * 1000; part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int)
F = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3); key = lambda p: tuple(np.round(p * 100).astype(int)); ids = {}; vid = np.array([ids.setdefault(key(p), len(ids)) for p in rest]); rep = {}
for i, v in enumerate(vid): rep.setdefault(int(v), i)
piece = set(int(v) for v in vid[part > 0]); cnt = collections.Counter()
for tri in F[(part[F] == 0).all(1)]:
    t = vid[tri]
    for i in range(3):
        e = tuple(sorted((int(t[i]), int(t[(i + 1) % 3]))))
        if e[0] != e[1]: cnt[e] += 1
adj = collections.defaultdict(list)
for (x, y), c in cnt.items():
    if c == 1 and x in piece and y in piece: adj[x].append(y); adj[y].append(x)
assert adj and all(len(v) == 2 for v in adj.values()), 'the skin edge on the piece is not one plain loop'
loop = sorted(adj); cR = max(loop, key=lambda v: rest[rep[v], 0]); cL = min(loop, key=lambda v: rest[rep[v], 0]); chains = []
for start in adj[cR]:
    ch = [cR, start]
    while ch[-1] != cL: ch.append([v for v in adj[ch[-1]] if v != ch[-2]][0])
    chains.append(ch)
up, lo = sorted(chains, key=lambda c: -np.mean([rest[rep[v], 1] for v in c])); c = rest[rep[cR]]; lowp = np.array([rest[rep[v]] for v in lo[1:12]]); upp = np.array([rest[rep[v]] for v in up[1:12]])
J, B, m, pr = head(a.inp); before = bytes(B); P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(float) * 1000; names = m['extras']['targetNames']; ti = pr['targets'][names.index('mouthSmileLeft')]['POSITION']
S = glbio.acc(J, B, ti).astype(float) * 1000; S0 = S.copy(); d = np.linalg.norm(P - c, axis=1); ic = int(np.argmin(d)); assert d[ic] < 0.02, 'the corner is not a point of --in'
dc = S[ic]; t = np.clip(1 - d / a.radius, 0, 1); w = s(t); S = S + w[:, None] * (dc - S)
dl = np.linalg.norm(P[:, None, :] - lowp[None], axis=2).min(1); du = np.linalg.norm(P[:, None, :] - upp[None], axis=2).min(1); ins = c[0] - P[:, 0]
w2 = s(np.clip(1 - dl / a.reach, 0, 1)) * np.clip((ins - 0.2) / 0.6, 0, 1) * np.clip((6 - ins) / 3, 0, 1) * (dl < du); S[:, 1] += a.lift * w2
ac = J['accessors'][ti]; sp = ac['sparse']; assert ac['componentType'] == 5126 and 'bufferView' not in ac and sp['indices']['componentType'] in (5123, 5125)   # the shape is a sparse list: its values are written over in place
vi = J['bufferViews'][sp['indices']['bufferView']]; vv = J['bufferViews'][sp['values']['bufferView']]; n = sp['count']; it = {5123: np.uint16, 5125: np.uint32}[sp['indices']['componentType']]; assert 'byteStride' not in vv
io = vi.get('byteOffset', 0) + sp['indices'].get('byteOffset', 0); o = vv.get('byteOffset', 0) + sp['values'].get('byteOffset', 0); idx = np.frombuffer(bytes(B[io:io + n * np.dtype(it).itemsize]), it).astype(int)
ch = np.nonzero(np.linalg.norm(S - S0, axis=1) > 0)[0]; assert np.isin(ch, idx).all(), 'a point to move is not in the shape\'s list'
val = np.frombuffer(bytes(B[o:o + n * 12]), np.float32).reshape(n, 3).copy(); sel = np.isin(idx, ch); val[sel] = (S[idx[sel]] / 1000).astype(np.float32); B[o:o + n * 12] = val.tobytes(); n = n * 12
if 'min' in ac: full = np.zeros((ac['count'], 3), np.float32); full[idx] = val; ac['min'] = [float(x) for x in full.min(0)]; ac['max'] = [float(x) for x in full.max(0)]
glbio.save(a.out, J, B); after = bytes(B)
moved = np.linalg.norm(S - S0, axis=1); r = dict(tool='pipeline/heads/donnie/tripo/second_builder/corner_slit_close.py', toolSha256=sha(os.path.abspath(__file__)), says='a trial, not landed; it lays no bar and judges nothing',
         **{'in': dict(file=os.path.basename(a.inp), sha256=sha(a.inp))}, fitted=dict(file=os.path.basename(a.fitted), sha256=sha(a.fitted)), out=dict(file=os.path.basename(a.out), sha256=sha(a.out), bytes=os.path.getsize(a.out)),
         radiusMm=a.radius, liftMm=a.lift, reachMm=a.reach, shape='mouthSmileLeft', cornerRestMm=[round(float(x), 2) for x in c], cornersShapeMm=[round(float(x), 2) for x in dc],
         pointsWithTheCorner=int((w > 0).sum()), pointsOfTheLowerEdgeLifted=int((w2 > 0).sum()), pointsMovedOver0_01Mm=int((moved > 0.01).sum()), mostAPointMovesMm=round(float(moved.max()), 2),
         mostAPointMovesAtTheHoldMm=round(float(moved.max()) * 0.75, 2), everyByteOutsideThatShapesPositionsStands=bool(before[:o] == after[:o] and before[o + n:] == after[o + n:]), sameByteLength=len(before) == len(after), fileBytesSame=os.path.getsize(a.inp) == os.path.getsize(a.out))
json.dump(r, open(a.report, 'w'), indent=1); print(json.dumps({k: r[k] for k in ('out', 'pointsWithTheCorner', 'pointsOfTheLowerEdgeLifted', 'pointsMovedOver0_01Mm', 'mostAPointMovesMm', 'everyByteOutsideThatShapesPositionsStands', 'sameByteLength')}))
