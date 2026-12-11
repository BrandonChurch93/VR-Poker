#!/usr/bin/env python3
"""SCRATCH slit41b.py (B6071 (6)(b),(c)): see slit41b.words.txt. A PLAN ON PAPER, nothing made. Reads; writes nothing. No bar."""
import sys, re, json, base64, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
what = sys.argv[1] if len(sys.argv) > 1 else '/tmp/l11/trialR.film.glb'
SETS = {'V3 back': [([12492, 12493, 12494, 12495, 12496], (0, 0, -1), 3.25), ([12418, 12498], (0, 0, -1), 3.0), ([12454, 12177], (0, 0, -1), .75)], 'V4 back with inward': [([12492, 12493, 12494, 12495, 12496], (.7071, 0, -.7071), 1.25), ([12418, 12498], (.7071, 0, -.7071), 1.0), ([12454, 12177], (-.7071, 0, -.7071), .25)]}
g, b = glbio.load('/tmp/s113/base.film.glb'); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float).reshape(-1, 3); T0 = [t.reshape(-1, 3) for t in D['targets']]; names = D['names']
g1, b1 = glbio.load(what); D1 = glbio.read_draw(g1, b1, 'head'); P1 = D1['attrs']['POSITION'].astype(float).reshape(-1, 3); T1 = [t.reshape(-1, 3) for t in D1['targets']]; assert D1['names'] == names
ALLROWS = [12492, 12493, 12494, 12495, 12496, 12418, 12498, 12454, 12177]
def mv(MOVES):
    MV = np.zeros_like(P1)
    for rows_, d_, mm_ in MOVES: MV[rows_] += np.array(d_, float) * mm_ * .001
    return MV
def count(P, I, part, eye, pts, n):
    """pts: the places in the world, the first n the px middles, then 16 a px. Returns middles, at least, at most, holes (px with a place), by piece."""
    Dr = pts - eye; Dr /= np.linalg.norm(Dr, axis=1)[:, None]; pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
    A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; e1, e2 = B - A, C - A; tv = eye - A; q = np.cross(tv, e1); te = (e2 * q).sum(1); near = np.zeros(len(Dr), int); hole = np.zeros(len(Dr), bool); dep = np.full(len(Dr), np.inf); kind = np.zeros(len(Dr), int)
    for a in range(0, len(Dr), 2000):
        Dc = Dr[a:a + 2000]; p = np.cross(Dc[:, None, :], e2[None]); det = (p * e1[None]).sum(2); ok = det > 1e-18; inv = 1 / np.where(ok, det, 1)
        uu = (p * tv[None]).sum(2) * inv; vv = (Dc @ q.T) * inv; tt = te[None] * inv; hit = ok & (uu >= -1e-7) & (vv >= -1e-7) & (uu + vv <= 1 + 1e-7) & (tt > 0)
        tf = np.where(hit, tt, np.inf); k = tf.argmin(1); tk = tf[np.arange(len(Dc)), k]; isp = piece[k] & np.isfinite(tk)
        beh = (hit & skin[None] & (tt > tk[:, None]) & (tt < tk[:, None] + .05)).any(1); near[a:a + 2000] = np.where(isp & beh, k + 1, 0); hole[a:a + 2000] = ~np.isfinite(tk); dep[a:a + 2000] = tk; kind[a:a + 2000] = np.where(np.isfinite(tk), np.where(piece[k], 2, np.where(skin[k], 1, 3)), 0)
    mid = near[:n] > 0; pl = (near[n:].reshape(n, 16) > 0).sum(1); hl = hole[:n] | hole[n:].reshape(n, 16).any(1); return int(mid.sum()), int((mid | (pl >= 4)).sum()), int((mid | (pl >= 1)).sum()), int(hl.sum()), near, dep, kind
def say(c): return f"at least {c[1]}, at most {c[2]}, HOLES {c[3]}"
def px(m, n): return int((m[:n] | m[n:].reshape(n, 16).any(1)).sum())
def cls(c0, c1, n):
    d0, k0, d1, k1 = c0[5], c0[6], c1[5], c1[6]; sl = (k0 == 2) & (k1 == 2) & (d1 - d0 >= .001); mx = float((d1 - d0)[sl].max() * 1000) if sl.any() else 0.
    return f"piece -> skin {px((k0 == 2) & (k1 == 1), n)}; SLIT (piece -> a piece face 1 mm or more further back) {px(sl, n)} px, most {mx:.2f} mm; piece -> none {px((k0 == 2) & (k1 == 0), n)}; skin -> piece {px((k0 == 1) & (k1 == 2), n)}"
moved_rows = ALLROWS
print(f"== {what.split('/')[-1]}; moves at rest in the head's frame; px read at the middle and 16 places")
W4 = json.load(open('/tmp/l41/w4.json')); assert W4['names'] == names
src = open('/tmp/l41/mouthpage.ts').read(); rec = lambda nm: {k: float(v) for k, v in re.findall(r'(\w+): ([0-9.]+)', re.search(nm + r': Record<string, number> = \{([^}]*)\}', src).group(1))}
POSES = {'rest': {}, 'the smile': {'mouthSmileLeft': 1.0, 'mouthSmileRight': 1.0}, "the laugh's peak": rec('LAUGH_PEAK'), "the laugh's hold": rec('LAUGH_HOLD'), 'the widest speech shape (viseme_aa 1.0)': {'viseme_aa': 1.0}}
I0 = np.asarray(D1['idx']).reshape(-1, 3).astype(int); part0 = np.asarray(D1['attrs']['_PART']).round().astype(int).reshape(-1)
JOBS = []
for tick in (71, 100):
    J = json.load(open(f'/tmp/l31/keep_film/film.pose.on.{tick}.json')); heads = [m for m in J['meshes'] if m.get('part')]
    hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); m = max(heads, key=hp)
    M = np.array(m['matrixWorld']).reshape(4, 4).T; w = np.array(W4[str(tick)]['w']); dH = (P1 - P0) + sum(w[i] * (T1[i] - T0[i]) for i in range(len(names)))
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float) + dH @ M[:3, :3].T; I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(m['part'], np.float32).round().astype(int)
    eye, aim = np.array(J['eye'], float), np.array(J['aim'], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(J['fov']) / 2); Wd, Ht = J['W'], J['H']
    z = (P - eye) @ f; pxy = np.stack([Wd / 2 + ((P - eye) @ r) / z / t * (Ht / 2), Ht / 2 - ((P - eye) @ u) / z / t * (Ht / 2)], 1); tp = pxy[I]
    for end, (x0, x1, y0, y1), row in (('left', (438, 470, 350, 380), 12492), ('right', (695, 722, 350, 378), 12454)):
        sel = np.nonzero(((tp[:, :, 0].max(1) > x0 - 14) & (tp[:, :, 0].min(1) < x1 + 15) & (tp[:, :, 1].max(1) > y0 - 14) & (tp[:, :, 1].min(1) < y1 + 15)) | np.isin(I, moved_rows).any(1))[0]
        pp = [(x + .5, y + .5) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]; n = len(pp); pp += [(x + (i + .5) / 4, y + (j + .5) / 4) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) for i in range(4) for j in range(4)]; pp = np.array(pp)
        pts = eye + f[None] + r[None] * ((pp[:, :1] - Wd / 2) / (Ht / 2) * t) + u[None] * ((Ht / 2 - pp[:, 1:]) / (Ht / 2) * t)
        JOBS.append((f"the far eye, tick {tick}, the {end} box (a px there is {2 * t * z[row] / Ht * 1000:.2f} mm)", P, I[sel], part, eye, pts, n, M[:3, :3].T))
for nm, wts in POSES.items():
    P = P1 + sum(v * T1[names.index(k)] for k, v in wts.items() if k in names)
    for end, rows_ in (('his right corner', [12492, 12493, 12494, 12495, 12496, 12418, 12498]), ('his left corner', [12454, 12177])):
        c = P[rows_].mean(0); eye = c + np.array([0, 0, .6]); gx = c[0] + (np.arange(56) - 28 + .5) * .00025; gy = c[1] + (np.arange(56) - 28 + .5) * .00025
        pp = [(x, y) for y in gy for x in gx]; n = len(pp); pp += [(x + ((i + .5) / 4 - .5) * .00025, y + ((j + .5) / 4 - .5) * .00025) for y in gy for x in gx for i in range(4) for j in range(4)]; pp = np.array(pp)
        pts = np.concatenate([pp, np.full((len(pp), 1), c[2])], 1); tp = P[I0][:, :, :2]
        sel = np.nonzero(((tp[:, :, 0].max(1) > gx[0] - .004) & (tp[:, :, 0].min(1) < gx[-1] + .004) & (tp[:, :, 1].max(1) > gy[0] - .004) & (tp[:, :, 1].min(1) < gy[-1] + .004)) | np.isin(I0, moved_rows).any(1))[0]
        JOBS.append((f"from his face's front, {nm}, {end}", P, I0[sel], part0, eye, pts, n, np.eye(3)))
for label, P, I, part, eye, pts, n, R in JOBS:
    c0 = count(P, I, part, eye, pts, n); print(f"{label}: no move {say(c0)}")
    for sn, MOVES in SETS.items():
        c1 = count(P + mv(MOVES) @ R, I, part, eye, pts, n); print(f"   {sn}: {say(c1)}; {cls(c0, c1, n)}", flush=True)
