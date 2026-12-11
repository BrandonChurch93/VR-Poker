#!/usr/bin/env python3
"""SCRATCH table41.py <end: left|right> <rows,comma> (B6071 (6)(b)): A PLAN ON PAPER, nothing made. See b6071.words.txt. The copy's pose at ticks 71 and 100 (the base's kept pose
plus the fitted trial's change, as line39.py); the named points moved at rest in the head's frame along eight named directions; at each step the px of the end's box whose middle
is near, with 4 or more of 16 places near, with 1 or more (near = by FRONTS ALONE the nearest triangle is a piece's face and a skin's face lies behind it within 50 mm).
Reads; writes nothing. No bar."""
import sys, json, base64, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
end, rows = sys.argv[1], [int(v) for v in sys.argv[2].split(',')]; what = sys.argv[3] if len(sys.argv) > 3 else '/tmp/l11/trialR.film.glb'
BOX = {'left': (438, 470, 350, 380), 'right': (695, 722, 350, 378)}[end]
g, b = glbio.load('/tmp/s113/base.film.glb'); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float).reshape(-1, 3); T0 = [t.reshape(-1, 3) for t in D['targets']]; names = D['names']
Wt = json.load(open('/tmp/l37/w.json')); assert Wt['names'] == names
g1, b1 = glbio.load(what); D1 = glbio.read_draw(g1, b1, 'head'); P1 = D1['attrs']['POSITION'].astype(float).reshape(-1, 3); T1 = [t.reshape(-1, 3) for t in D1['targets']]
S = {}
for tick in (71, 100):
    J = json.load(open(f'/tmp/l31/keep_film/film.pose.on.{tick}.json')); heads = [m for m in J['meshes'] if m.get('part')]
    hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); m = max(heads, key=hp)
    M = np.array(m['matrixWorld']).reshape(4, 4).T; w = np.array(Wt[str(tick)]['w']); dH = (P1 - P0) + sum(w[i] * (T1[i] - T0[i]) for i in range(len(names)))
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float) + dH @ M[:3, :3].T; I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(m['part'], np.float32).round().astype(int)
    eye, aim = np.array(J['eye'], float), np.array(J['aim'], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(J['fov']) / 2); Wd, Ht = J['W'], J['H']
    z = (P - eye) @ f; px = np.stack([Wd / 2 + ((P - eye) @ r) / z / t * (Ht / 2), Ht / 2 - ((P - eye) @ u) / z / t * (Ht / 2)], 1); tp = px[I]; x0, x1, y0, y1 = BOX
    sel = np.nonzero(((tp[:, :, 0].max(1) > x0 - 14) & (tp[:, :, 0].min(1) < x1 + 15) & (tp[:, :, 1].max(1) > y0 - 14) & (tp[:, :, 1].min(1) < y1 + 15)) | np.isin(I, rows).any(1))[0]
    pts = [(x + .5, y + .5) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]; npx = len(pts)
    pts += [(x + (i + .5) / 4, y + (j + .5) / 4) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) for i in range(4) for j in range(4)]; pts = np.array(pts)
    Dr = f[None] + r[None] * ((pts[:, :1] - Wd / 2) / (Ht / 2) * t) + u[None] * ((Ht / 2 - pts[:, 1:]) / (Ht / 2) * t); Dr /= np.linalg.norm(Dr, axis=1)[:, None]
    pt = part[I[sel]]; S[tick] = dict(P=P, I=I[sel], sel=sel, skin=(pt == 0).all(1), piece=(pt != 0).all(1), eye=eye, Dr=Dr, npx=npx, M=M[:3, :3])
SKIP = set()
def count(tick, move):
    s = S[tick]; P = s['P'].copy(); P[rows] += s['M'] @ move; A, B, C = P[s['I'][:, 0]], P[s['I'][:, 1]], P[s['I'][:, 2]]; e1, e2 = B - A, C - A; tv = s['eye'] - A; q = np.cross(tv, e1); te = (e2 * q).sum(1)
    near = np.zeros(len(s['Dr']), int)
    HOLE = np.zeros(len(s['Dr']), bool)  # a HOLE: the line meets no triangle's face at all (only backs, or nothing): the room would show
    for a in range(0, len(s['Dr']), 3000):
        Dc = s['Dr'][a:a + 3000]; p = np.cross(Dc[:, None, :], e2[None]); det = (p * e1[None]).sum(2); ok = det > 1e-18; inv = 1 / np.where(ok, det, 1)
        uu = (p * tv[None]).sum(2) * inv; vv = (Dc @ q.T) * inv; tt = te[None] * inv; hit = ok & (uu >= -1e-7) & (vv >= -1e-7) & (uu + vv <= 1 + 1e-7) & (tt > 0)
        tf = np.where(hit, tt, np.inf); k = tf.argmin(1); tk = tf[np.arange(len(Dc)), k]; isp = s['piece'][k] & np.isfinite(tk)
        beh = (hit & s['skin'][None] & (tt > tk[:, None]) & (tt < tk[:, None] + .05)).any(1); near[a:a + 3000] = np.where(isp & beh, s['sel'][k], 0); HOLE[a:a + 3000] = ~np.isfinite(tk)
    near[np.isin(near, list(SKIP))] = 0
    n = s['npx']; mid = near[:n] > 0; pl = (near[n:].reshape(n, 16) > 0).sum(1); tri = {}
    for v in np.unique(near[near > 0]): tri[int(v)] = int(((near[:n] == v) | (near[n:].reshape(n, 16) == v).any(1)).sum())
    hl = HOLE[:n] | HOLE[n:].reshape(n, 16).any(1)
    return int(mid.sum()), int((mid | (pl >= 4)).sum()), int((mid | (pl >= 1)).sum()), tri, int(hl.sum())
xs = np.sign(P0[rows[0], 0]); DIRS = {'back': (0, 0, -1), 'inward': (-xs, 0, 0), 'outward': (xs, 0, 0), 'up': (0, 1, 0), 'down': (0, -1, 0), 'back with inward': (-xs, 0, -1), 'back with up': (0, 1, -1), 'back with down': (0, -1, -1)}
print(f"== the {end} end, rows {rows} moved at rest in the head's frame (x {'+' if xs > 0 else '-'} is outward here); file {what.split('/')[-1]}; box x {BOX[0]}..{BOX[1]}, y {BOX[2]}..{BOX[3]}")
c0 = {t_: count(t_, np.zeros(3)) for t_ in (71, 100)}; print(' no move, ticks 71 | 100: by middles %d | %d; at least %d | %d; at most %d | %d; by piece (px with a place or the middle near) %s | %s; HOLES (px with a place where the line meets no face) %d | %d' % (c0[71][0], c0[100][0], c0[71][1], c0[100][1], c0[71][2], c0[100][2], c0[71][3], c0[100][3], c0[71][4], c0[100][4]), flush=True)
tri_rows = {int(k): S[71]['I'][i].tolist() for i, k in enumerate(S[71]['sel'])}; SKIP |= {k for k in set(c0[71][3]) | set(c0[100][3]) if not set(tri_rows[k]) & set(rows)}
c1 = {t_: count(t_, np.zeros(3)) for t_ in (71, 100)}; print(f" LEFT OUT of the counts below: pieces {sorted(SKIP)}, which hang on none of the moved rows; with them left out, no move: at least {c1[71][1]} | {c1[100][1]}, at most {c1[71][2]} | {c1[100][2]}", flush=True)
print(f" triangles that hang on the rows: " + '; '.join(f"{r_}: {np.nonzero((S[71]['I'] == r_).any(1))[0].size}" for r_ in rows), flush=True)
for nm, d in DIRS.items():
    d = np.array(d, float); d /= np.linalg.norm(d); got = {}
    def both(s_):
        if s_ not in got: got[s_] = [count(t_, d * s_ * .001) for t_ in (71, 100)]
        return got[s_]
    def first(test):
        prev = 0.0
        for s_ in range(1, 13):
            if test(both(float(s_))):
                for s2 in np.arange(prev + .25, s_, .25):
                    if test(both(float(s2))): return float(s2)
                return float(s_)
            prev = float(s_)
        return None
    lo = first(lambda c: c[0][1] == 0 and c[1][1] == 0); hi = first(lambda c: c[0][2] == 0 and c[1][2] == 0); c12 = both(12.0)
    print(f" {nm} {np.round(d, 3).tolist()}: AT LEAST 0 at both ticks " + (f"from {lo:.2f} mm" if lo is not None else "not to 12 mm") + "; AT MOST 0 at both ticks " + (f"from {hi:.2f} mm" if hi is not None else "not to 12 mm")
          + (f"; at 12 mm at least {c12[0][1]} | {c12[1][1]}, at most {c12[0][2]} | {c12[1][2]}, by piece {c12[0][3]} | {c12[1][3]}" if hi is None else '') + (f"; HOLES at {lo:.2f} mm: {both(lo)[0][4]} | {both(lo)[1][4]} px" if lo is not None else '') + (f"; HOLES at {hi:.2f} mm: {both(hi)[0][4]} | {both(hi)[1][4]} px" if hi is not None and hi != lo else '') + (f"; HOLES at 12 mm: {c12[0][4]} | {c12[1][4]} px" if lo is None else '') + (f"; at {lo:.2f} mm at most {both(lo)[0][2]} | {both(lo)[1][2]}, by piece {both(lo)[0][3]} | {both(lo)[1][3]}" if lo is not None and hi != lo else ''), flush=True)
