#!/usr/bin/env python3
"""pocket_through.py: points of the skin's mouth pocket behind the lower lip that stand IN FRONT of the outer skin at a face (reads only; numpy).

    python3 pocket_through.py --glb HEAD.glb [--faces '[{"jawOpen":0.678},{"viseme_aa":1,"jawOpen":0.749}]'] [--box -60,60,-130,-112] [--report r.json]

WHY (B2072 (b)): the black slit under the lower lip on film at the page's widest speech. MEASURED on the page (dark_line.py on neck_probe.mjs's
dump): at 205 of its 206 dark px the skin's own pocket stands in front, seen from its back (the lower lip's inner side), and what is drawn
first is the pocket's floor. The fold's own row (turned triangles) does not read this: with the fold unturned the slit's count stays.
THE READING. The skin = draw `head` without the hair (on rough the points whose _PART is 0). A point is READ when at rest it lies in the box
(x0,x1,y0,y1 in mm in the head's frame, the head's own step laid on) and at rest a ray from it straight forward (+z) meets a skin triangle
that faces forward (its normal's z over 0) and does not hold the point: the point stands BEHIND the outer skin. At a face (the shapes laid at
their shares) the same ray is cast from the moved point against the moved skin. The point has COME THROUGH when the ray meets no
forward-facing skin triangle any more AND meets one straight behind it (-z): outer skin stands on its line and the point is in front of it
(the lead, B2103 (2)). How far in front is the distance straight back to the nearest such triangle.
A point with no forward-facing skin on its line at all, in front or behind, stands IN THE OPENING of the mouth. Those are counted apart and
carry no bar; for each it says how far it stands behind the lower lip's inner edge at the face, in mm along z: the lower lip is the skin
points that mouthRollLower moves more than half as far as the point it moves most (the holds' reader's own rule), and the inner edge by a
point is the highest of the lip's points at the face within 3 mm of it in x (the nearest in x when none is that near).
It says, by face: points read, points come through, the most and the middle mm in front, the box of the come-through points at rest, and
the points in the opening with their distances.
What it does not read: how the place looks. That takes the pair from the seat.
"""
import argparse, hashlib, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbio


def skin(path):
    J, B = glbio.load(path); nd = next(n for n in J['nodes'] if n.get('name') == 'head'); pr = J['meshes'][nd['mesh']]['primitives'][0]; at = pr['attributes']
    P = np.asarray(glbio.acc(J, B, at['POSITION']), float) * 1000 + np.array(nd.get('translation') or [0, 0, 0], float) * 1000
    T = np.asarray(glbio.acc(J, B, pr['indices'])).reshape(-1, 3).astype(np.int64)
    part = np.rint(np.asarray(glbio.acc(J, B, at['_PART'])).reshape(-1)).astype(int) if '_PART' in at else np.zeros(len(P), int)
    names = (J['meshes'][nd['mesh']].get('extras') or {}).get('targetNames') or []
    S = {n: np.asarray(glbio.acc(J, B, t['POSITION']), float) * 1000 for n, t in zip(names, pr.get('targets') or [])}
    T = T[(part[T] == 0).all(1)]
    return P, T, S, part


def forward_hits(Q, T, pts, sign):
    """for each point index in pts: the least distance along sign * z to a skin triangle whose normal's z is over 0 and that does not hold the point (inf when none)"""
    A, B, C = Q[T[:, 0]], Q[T[:, 1]], Q[T[:, 2]]; nz = np.cross(B - A, C - A)[:, 2]; keep = nz > 0; A, B, C, Tk = A[keep], B[keep], C[keep], T[keep]
    lox = np.minimum(np.minimum(A[:, 0], B[:, 0]), C[:, 0]); hix = np.maximum(np.maximum(A[:, 0], B[:, 0]), C[:, 0]); loy = np.minimum(np.minimum(A[:, 1], B[:, 1]), C[:, 1]); hiy = np.maximum(np.maximum(A[:, 1], B[:, 1]), C[:, 1])
    out = np.full(len(pts), np.inf)
    for k, i in enumerate(pts):
        x, y, z = Q[i]; c = np.nonzero((lox <= x) & (hix >= x) & (loy <= y) & (hiy >= y) & (Tk != i).all(1))[0]
        if not len(c): continue
        a, b, d = A[c], B[c], C[c]; den = (b[:, 1] - d[:, 1]) * (a[:, 0] - d[:, 0]) + (d[:, 0] - b[:, 0]) * (a[:, 1] - d[:, 1]); ok = np.abs(den) > 1e-12; den = np.where(ok, den, 1)
        w0 = ((b[:, 1] - d[:, 1]) * (x - d[:, 0]) + (d[:, 0] - b[:, 0]) * (y - d[:, 1])) / den; w1 = ((d[:, 1] - a[:, 1]) * (x - d[:, 0]) + (a[:, 0] - d[:, 0]) * (y - d[:, 1])) / den; w2 = 1 - w0 - w1
        t = (w0 * a[:, 2] + w1 * b[:, 2] + w2 * d[:, 2] - z) * sign; hit = ok & (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (t > 1e-6)
        if hit.any(): out[k] = t[hit].min()
    return out


def read(path, faces, box):
    P, T, S, part = skin(path); x0, x1, y0, y1 = box
    cand = np.nonzero((part == 0) & (P[:, 0] >= x0) & (P[:, 0] <= x1) & (P[:, 1] >= y0) & (P[:, 1] <= y1))[0]; cand = np.intersect1d(cand, np.unique(T))
    d0 = forward_hits(P, T, cand, 1); pts = cand[np.isfinite(d0)]; res = []
    rl = np.linalg.norm(S['mouthRollLower'], axis=1); lip = np.intersect1d(np.nonzero(rl > 0.5 * rl.max())[0], np.unique(T))
    for f in faces:
        Q = P.copy()
        for n, w in f.items(): Q += w * S[n]
        d1 = forward_hits(Q, T, pts, 1); unc = pts[~np.isfinite(d1)]; back = forward_hits(Q, T, unc, -1); thr = unc[np.isfinite(back)]; opn = unc[~np.isfinite(back)]; fin = back[np.isfinite(back)]
        lipq = Q[lip]; behind = []
        for i in opn:                                                # how far the point stands behind the lower lip's inner edge at the face
            dx = np.abs(lipq[:, 0] - Q[i, 0]); c = np.nonzero(dx <= 3.0)[0]; q = c[np.argmax(lipq[c, 1])] if len(c) else int(np.argmin(dx)); behind.append(round(float(lipq[q, 2] - Q[i, 2]), 1))
        res.append(dict(face=f, pointsRead=int(len(pts)), comeThrough=int(len(thr)), mostMmInFront=round(float(fin.max()), 2) if len(fin) else None, middleMmInFront=round(float(np.median(fin)), 2) if len(fin) else None,
                        boxAtRestMm=[[round(float(v), 1) for v in P[thr].min(0)], [round(float(v), 1) for v in P[thr].max(0)]] if len(thr) else None, points=[int(i) for i in thr],
                        inTheOpening=int(len(opn)), inTheOpeningMmBehindTheLowerLipsInnerEdge=sorted(behind), inTheOpeningBoxAtRestMm=[[round(float(v), 1) for v in P[opn].min(0)], [round(float(v), 1) for v in P[opn].max(0)]] if len(opn) else None))
    return res


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--faces', default='[{"jawOpen":0.678},{"viseme_aa":1,"jawOpen":0.749}]'); ap.add_argument('--box', default='-60,60,-130,-112'); ap.add_argument('--report', default=''); a = ap.parse_args()
    assert '/references/' not in os.path.abspath(a.glb); box = [float(v) for v in a.box.split(',')]; res = read(a.glb, json.loads(a.faces), box)
    rep = dict(tool='pipeline/heads/donnie/tripo/pocket_through.py', head=dict(file=os.path.basename(a.glb), sha256=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest()), boxMm=box, faces=res)
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
    for r in res: print(json.dumps({k: v for k, v in r.items() if k != 'points'}))
