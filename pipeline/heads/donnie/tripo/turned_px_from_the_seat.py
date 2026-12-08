#!/usr/bin/env python3
"""turned_px_from_the_seat.py: a READER (B3524 (a)): the skin triangles a trial head file turns over that the head file in hand does not,
where they lie, and the px of them drawn from the seat. (reads only; numpy)

    python3 -B turned_px_from_the_seat.py --tier rough --dump DIR/dump.rough --glb donnie-head.rough.glb --lay TRIAL.glb
        [--line public/faces/A6.79.json --frames 171] [--fovs 26.3,70] [--out r.json]

THE SET: shapes.test.mjs's row B1731 (6), word for word (turned_under_the_lip_by_part.py reads the same count): a triangle of the draw head
(hair, _PART 6, left out) whose middle at rest stands within 60 mm of x 0, from 180 to 75 mm under the head's origin, in front of 40 mm
behind it, is turned over in a face when its own normal in the face points more than 90 degrees away from its normal at rest; the row's
faces are jawOpen 0.678 and viseme_aa 1 with jawOpen 0.749. The set is every triangle turned over in the trial at one of the two faces
and not turned over in --glb at that same face. Where they lie is printed (the box of their middles at rest, counts by side).
THE PX: chin_px_by_part.py's own lay and chin_before_neck.py's own camera and raster on neck_probe.mjs's dump of the page: the trial's
draw `head` is laid through the head's frame of the dump at each look (the frame's own pitch, cards, you, down), the body and the head's
other draws as dumped, and every triangle the page would draw (each draw's side as the dump says it) is rastered; a px is counted when
the triangle in front on it is of the set. Faces: the dump's own widest speech and laugh's peak, and each --frames of --line.
Printed for each look, angle and face: `pxOfTheSet` (the set's triangles in front on a px, turned over in that face or not),
`pxOfTheSetTurnedInThisFace` (only those whose normal in THIS face is more than 90 degrees from rest: the count B3524 (a) bars at 0),
and the same two counts of --glb's own lay (`inHand`) beside them. It changes nothing, judges nothing, holds no bar."""
import argparse, base64, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from neck_count import raster
from chin_before_neck import camera
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--tier', required=True); ap.add_argument('--dump', required=True); ap.add_argument('--glb', required=True); ap.add_argument('--lay', required=True)
ap.add_argument('--line', default=''); ap.add_argument('--frames', default=''); ap.add_argument('--fovs', default='26.3,70'); ap.add_argument('--out', default=''); a = ap.parse_args()
for p in (a.dump, a.glb, a.lay): assert '/references/' not in os.path.abspath(p)
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); ROWFACES = [('jawOpen 0.678', {'jawOpen': 0.678}), ('viseme_aa 1 with jawOpen 0.749', {'viseme_aa': 1, 'jawOpen': 0.749})]


def sel(dump):
    meta = json.load(open(os.path.join(dump, 'dump.meta.json'))); off = 0; tri = []; td = []; tr = []
    for di, s in enumerate(meta['sel']):
        q = np.array(s['trianglesRowAndCorners'], dtype=np.int64).reshape(-1, 4); lo, hi = s.get('trianglesDrawnInThePicture', [0, s['trianglesInTheDraw']]); q = q[(q[:, 0] >= lo) & (q[:, 0] < hi)]
        tri.append(q[:, 1:] + off); td.append(np.full(len(q), di)); tr.append(q[:, 0]); off += len(s['pointRows'])
    return meta, np.concatenate(tri), np.concatenate(td), np.concatenate(tr)


def headfile(p):
    J, B = glbedit.load(p); m = glbedit.read(J, B, 'head'); t = np.array(next(n for n in J['nodes'] if 'mesh' in n and J['meshes'][n['mesh']]['name'] == 'head').get('translation') or [0, 0, 0], float) * 1000
    part = np.asarray(m['part']).reshape(-1).round().astype(int) if m.get('part') is not None else np.zeros(len(m['P']), int)
    return np.asarray(m['P'], float) * 1000 + t, np.asarray(m['T']), np.asarray(m['S'], float) * 1000, list(m['names']), part


meta, tri, td, tr = sel(a.dump); name = np.array([s['name'] for s in meta['sel']]); side = np.array([s['side'] for s in meta['sel']])[td]
assert meta['head']['sha256'] == sha(a.glb), 'the dump is not of this head file'
Pr, T, S, names, part = headfile(a.glb); Pl, Tl, Sl, namesl, _ = headfile(a.lay); assert Tl.shape == T.shape and (Tl == T).all() and np.abs(Pl - Pr).max() == 0, 'the trial has other triangles or another rest'
mid = Pr[T].mean(1); box = (part[T] != 6).all(1) & (np.abs(mid[:, 0]) <= 60) & (mid[:, 1] >= -180) & (mid[:, 1] < -75) & (mid[:, 2] > -40)
nrm = lambda X: np.cross(X[T[:, 1]] - X[T[:, 0]], X[T[:, 2]] - X[T[:, 0]]); n0 = nrm(Pr)
face_of = lambda P0, Sx, nx, f: P0 + sum(w * Sx[nx.index(k)] for k, w in f.items() if k in nx)
turned = lambda Sx, nx, f: (n0 * nrm(face_of(Pr, Sx, nx, f))).sum(1) < 0
new = np.zeros(len(T), bool); byface = {}
for fn, f in ROWFACES:
    tl = box & turned(Sl, namesl, f); th = box & turned(S, names, f); nw = tl & ~th; new |= nw; byface[fn] = dict(turnedInHand=int(th.sum()), turnedInTheTrial=int(tl.sum()), turnedInTheTrialAndNotInHand=int(nw.sum()), turnedInHandAndNotInTheTrial=int((th & ~tl).sum()))
q = mid[new]
doc = dict(tool='pipeline/heads/donnie/tripo/turned_px_from_the_seat.py', tier=a.tier, headSha256=sha(a.glb), trial=dict(file=os.path.basename(a.lay), sha256=sha(a.lay)), checkout=meta['checkout'], rowsBoxMm=[-60, 60, -180, -75, -40, None], rowsFaces=byface,
           theSet=dict(triangles=int(new.sum()), boxOfTheirMiddlesAtRestMm=([[round(float(v), 1) for v in q.min(0)], [round(float(v), 1) for v in q.max(0)]] if len(q) else None), xUnder0=int((q[:, 0] < 0).sum()), x0OrOver=int((q[:, 0] >= 0).sum()),
                       areaAtRestMm2=round(float(np.linalg.norm(n0[new], axis=1).sum() / 2), 1)), poses=[])
print(a.tier, 'the set:', json.dumps(doc['theSet']), json.dumps(byface))
extra = []
if a.line:
    L = json.load(open(a.line)); C = {k: (base64.b64decode(v) if isinstance(v, str) else bytes([v]) * L['frames']) for k, v in L['curves'].items()}
    for fr in [int(v) for v in a.frames.split(',')]: extra.append((f"line {L['id']} frame {fr}", {k: round(b[fr] / 255, 4) for k, b in C.items() if b[fr]}))
    doc['line'] = dict(file=os.path.basename(a.line), sha256=sha(a.line), id=L['id'], weights="each curve's byte at the frame over 255")
hd = next(i for i, x in enumerate(meta['sel']) if x['name'] == 'head'); h0 = sum(len(x['pointRows']) for x in meta['sel'][:hd]); rows = np.array(meta['sel'][hd]['pointRows']); still = np.abs(S).max((0, 2))[rows] == 0
skin = name[td] == 'head'; ids = np.arange(len(tri)); inset = np.zeros(len(tri), bool); inset[skin] = new[tr[skin]]


def px_of(P, fov, tn):
    project, along, W, H, C = camera(meta, fov); px, z = project(P); A = px[tri]
    front = ((A[:, 1, 0] - A[:, 0, 0]) * (A[:, 2, 1] - A[:, 0, 1]) - (A[:, 1, 1] - A[:, 0, 1]) * (A[:, 2, 0] - A[:, 0, 0])) < 0; drawn = (side == 2) | ((side == 0) & front) | ((side == 1) & ~front)
    if not inset.any(): return dict(pxOfTheSet=0, pxOfTheSetTurnedInThisFace=0, trianglesOfTheSetThePageDraws=0, trianglesOfTheSetTurnedInThisFace=0)   # an empty set draws no px
    c = px[np.unique(tri[inset])]; x0 = max(0, int(np.floor(c[:, 0].min())) - 2); x1 = min(W, int(np.ceil(c[:, 0].max())) + 2); y0 = max(0, int(np.floor(c[:, 1].min())) - 2); y1 = min(H, int(np.ceil(c[:, 1].max())) + 2)
    if x1 <= x0 or y1 <= y0: return dict(pxOfTheSet=0, pxOfTheSetTurnedInThisFace=0, trianglesOfTheSetThePageDraws=0)
    roi = (x0, y0, x1, y1); shp = (y1 - y0, x1 - x0); zb = np.full(shp, np.inf); ib = np.full(shp, -1); raster(px, z, tri[drawn], ids[drawn], roi, zb, ib)
    on = ib >= 0; hit = np.zeros(shp, bool); hit[on] = inset[ib[on]]; tt = np.zeros(len(tri), bool); tt[skin] = tn[tr[skin]]; ht = np.zeros(shp, bool); ht[on] = (inset & tt)[ib[on]]
    return dict(pxOfTheSet=int(hit.sum()), pxOfTheSetTurnedInThisFace=int(ht.sum()), trianglesOfTheSetThePageDraws=int((inset & drawn).sum()), trianglesOfTheSetTurnedInThisFace=int((new & tn).sum()))


for p in meta['poses']:
    if not (isinstance(p, dict) and p.get('drawn') and os.path.exists(os.path.join(a.dump, p['name'] + '.f32'))): continue
    P = np.fromfile(os.path.join(a.dump, p['name'] + '.f32'), np.float32).reshape(-1, 3).astype(np.float64); face = p.get('face') or {}
    X = Pr[rows][still]; Y = P[h0:h0 + len(rows)][still]; Xc = X - X.mean(0); Yc = Y - Y.mean(0); U, _, Vt = np.linalg.svd(Xc.T @ Yc); D = np.diag([1, 1, np.sign(np.linalg.det(U @ Vt))]); R = (U @ D @ Vt).T; t = Y.mean(0) - X.mean(0) @ R.T
    lay = lambda Pf, Sf, nf, f: (Pf[rows] + sum(w * Sf[nf.index(k)][rows] for k, w in f.items() if k in nf)) @ R.T + t
    miss = float(np.abs(lay(Pr, S, names, face) - P[h0:h0 + len(rows)]).max())
    faces = [(('the laugh\'s peak' if 'laugh' in p['name'] else 'the widest speech') + ' (the dump\'s own face)', face)] + (extra if 'widestSpeech' in p['name'] else [])
    for fov in [float(v) for v in a.fovs.split(',')]:
        for fn, f in faces:
            P2 = P.copy(); P2[h0:h0 + len(rows)] = lay(Pl, Sl, namesl, f); r = px_of(P2, fov, turned(Sl, namesl, f)); P3 = P.copy(); P3[h0:h0 + len(rows)] = lay(Pr, S, names, f); r['inHand'] = {k: v for k, v in px_of(P3, fov, turned(S, names, f)).items() if k.startswith('px')}
            doc['poses'].append(dict(pose=p['name'], fovDeg=fov, face=fn, weights=f, theLayOfTheFileInHandMissesTheDumpMm=round(miss, 3), **r))
            print(a.tier, p['name'], fov, fn, '| px of the set', r['pxOfTheSet'], '| of them turned in this face', r['pxOfTheSetTurnedInThisFace'], '| triangles of the set turned in this face', r.get('trianglesOfTheSetTurnedInThisFace'), '| in hand', json.dumps(r['inHand']))
if a.out: json.dump(doc, open(a.out, 'w'), indent=1)
