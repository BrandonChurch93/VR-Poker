#!/usr/bin/env python3
"""SCRATCH rows41.py (B6071 (6)(c)): see rows41.words.txt. A PLAN ON PAPER, nothing made. Reads; writes nothing. No bar."""
import sys, re, json, base64, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
what = sys.argv[1] if len(sys.argv) > 1 else '/tmp/l11/trialR.film.glb'
MOVES = [([12492, 12493, 12494, 12495, 12496], (1, 0, 0), .75), ([12418, 12498], (1, 0, 0), 1.0), ([12454, 12177], (-1, 0, 0), .25)]
g, b = glbio.load('/tmp/s113/base.film.glb'); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float).reshape(-1, 3); T0 = [t.reshape(-1, 3) for t in D['targets']]; names = D['names']
g1, b1 = glbio.load(what); D1 = glbio.read_draw(g1, b1, 'head'); P1 = D1['attrs']['POSITION'].astype(float).reshape(-1, 3); T1 = [t.reshape(-1, 3) for t in D1['targets']]; assert D1['names'] == names
MV = np.zeros_like(P1)
for rows_, d_, mm_ in MOVES: MV[rows_] += np.array(d_, float) * mm_ * .001
def count(P, I, part, eye, pts, n):
    """pts: the places in the world, the first n the px middles, then 16 a px. Returns middles, at least, at most, holes (px with a place), by piece."""
    Dr = pts - eye; Dr /= np.linalg.norm(Dr, axis=1)[:, None]; pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
    A, B, C = P[I[:, 0]], P[I[:, 1]], P[I[:, 2]]; e1, e2 = B - A, C - A; tv = eye - A; q = np.cross(tv, e1); te = (e2 * q).sum(1); near = np.zeros(len(Dr), int); hole = np.zeros(len(Dr), bool)
    for a in range(0, len(Dr), 2000):
        Dc = Dr[a:a + 2000]; p = np.cross(Dc[:, None, :], e2[None]); det = (p * e1[None]).sum(2); ok = det > 1e-18; inv = 1 / np.where(ok, det, 1)
        uu = (p * tv[None]).sum(2) * inv; vv = (Dc @ q.T) * inv; tt = te[None] * inv; hit = ok & (uu >= -1e-7) & (vv >= -1e-7) & (uu + vv <= 1 + 1e-7) & (tt > 0)
        tf = np.where(hit, tt, np.inf); k = tf.argmin(1); tk = tf[np.arange(len(Dc)), k]; isp = piece[k] & np.isfinite(tk)
        beh = (hit & skin[None] & (tt > tk[:, None]) & (tt < tk[:, None] + .05)).any(1); near[a:a + 2000] = np.where(isp & beh, k + 1, 0); hole[a:a + 2000] = ~np.isfinite(tk)
    mid = near[:n] > 0; pl = (near[n:].reshape(n, 16) > 0).sum(1); hl = hole[:n] | hole[n:].reshape(n, 16).any(1); return int(mid.sum()), int((mid | (pl >= 4)).sum()), int((mid | (pl >= 1)).sum()), int(hl.sum()), near
def say(c): return f"at least {c[1]}, at most {c[2]}, HOLES {c[3]}"
moved_rows = sorted({r_ for rows_, _, _ in MOVES for r_ in rows_})
print(f"== {what.split('/')[-1]}; the moves, at rest in the head's frame, all together: " + '; '.join(f"rows {rows_} by {mm_} mm along {list(d_)}" for rows_, d_, mm_ in MOVES))
# (i) the far eye
W4 = json.load(open('/tmp/l41/w4.json')); assert W4['names'] == names
print('(i) THE FAR EYE, the kept pose, the ends\' boxes (left x 438..470, y 350..380; right x 695..722, y 350..378): no move -> with the moves')
for tick in (40, 71, 100, 125):
    J = json.load(open(f'/tmp/l31/keep_film/film.pose.on.{tick}.json')); heads = [m for m in J['meshes'] if m.get('part')]
    hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); m = max(heads, key=hp)
    M = np.array(m['matrixWorld']).reshape(4, 4).T; w = np.array(W4[str(tick)]['w']); dH = (P1 - P0) + sum(w[i] * (T1[i] - T0[i]) for i in range(len(names)))
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float) + dH @ M[:3, :3].T; I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int); part = dec(m['part'], np.float32).round().astype(int)
    eye, aim = np.array(J['eye'], float), np.array(J['aim'], float); f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(J['fov']) / 2); Wd, Ht = J['W'], J['H']
    z = (P - eye) @ f; px = np.stack([Wd / 2 + ((P - eye) @ r) / z / t * (Ht / 2), Ht / 2 - ((P - eye) @ u) / z / t * (Ht / 2)], 1); tp = px[I]; out = []
    for end, (x0, x1, y0, y1) in (('left', (438, 470, 350, 380)), ('right', (695, 722, 350, 378))):
        sel = np.nonzero(((tp[:, :, 0].max(1) > x0 - 14) & (tp[:, :, 0].min(1) < x1 + 15) & (tp[:, :, 1].max(1) > y0 - 14) & (tp[:, :, 1].min(1) < y1 + 15)) | np.isin(I, moved_rows).any(1))[0]
        pp = [(x + .5, y + .5) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]; n = len(pp); pp += [(x + (i + .5) / 4, y + (j + .5) / 4) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1) for i in range(4) for j in range(4)]; pp = np.array(pp)
        pts = eye + f[None] + r[None] * ((pp[:, :1] - Wd / 2) / (Ht / 2) * t) + u[None] * ((Ht / 2 - pp[:, 1:]) / (Ht / 2) * t)
        c0 = count(P, I[sel], part, eye, pts, n); c1 = count(P + MV @ M[:3, :3].T, I[sel], part, eye, pts, n); out.append(f"{end}: {say(c0)} -> {say(c1)}")
    print(f" tick {tick}: " + '; '.join(out), flush=True)
# (ii) from his face's front
src = open('/tmp/l41/mouthpage.ts').read(); rec = lambda nm: {k: float(v) for k, v in re.findall(r'(\w+): ([0-9.]+)', re.search(nm + r': Record<string, number> = \{([^}]*)\}', src).group(1))}
rim = sorted(set(moved_rows) | {12455, 12456, 12457, 12458, 12490, 12491, 12497}); vis = [n_ for n_ in names if n_.startswith('viseme_')]; wide = max(vis, key=lambda n_: float(np.linalg.norm(T1[names.index(n_)][rim], axis=1).max()))
POSES = {'rest': {}, 'the smile': {'mouthSmileLeft': 1.0, 'mouthSmileRight': 1.0}, "the laugh's peak": rec('LAUGH_PEAK'), "the laugh's hold": rec('LAUGH_HOLD'), f'the widest speech shape ({wide} 1.0)': {wide: 1.0}}
I = D1['idx'].reshape(-1, 3).astype(int) if 'idx' in D1 else np.asarray(D['idx']).reshape(-1, 3).astype(int); part = None
for key in D1['attrs']:
    if key.upper().startswith('_PART') or key.lower() == 'part': part = np.asarray(D1['attrs'][key]).round().astype(int).reshape(-1)
assert part is not None, list(D1['attrs'])
print("(ii) FROM HIS FACE'S FRONT, my own eye (600 mm before each corner, a box of 14 mm, px of 0.25 mm): no move -> with the moves")
for nm, wts in POSES.items():
    missing = [k for k in wts if k not in names]; P = P1 + sum(v * T1[names.index(k)] for k, v in wts.items() if k in names); out = []
    for end, rows_ in (('his right corner', [12492, 12493, 12494, 12495, 12496, 12418, 12498]), ('his left corner', [12454, 12177])):
        c = P[rows_].mean(0); eye = c + np.array([0, 0, .6]); gx = c[0] + (np.arange(56) - 28 + .5) * .00025; gy = c[1] + (np.arange(56) - 28 + .5) * .00025
        pp = [(x, y) for y in gy for x in gx]; n = len(pp); pp += [(x + ((i + .5) / 4 - .5) * .00025, y + ((j + .5) / 4 - .5) * .00025) for y in gy for x in gx for i in range(4) for j in range(4)]; pp = np.array(pp)
        pts = np.concatenate([pp, np.full((len(pp), 1), c[2])], 1); tp = P[I][:, :, :2]
        sel = np.nonzero(((tp[:, :, 0].max(1) > gx[0] - .004) & (tp[:, :, 0].min(1) < gx[-1] + .004) & (tp[:, :, 1].max(1) > gy[0] - .004) & (tp[:, :, 1].min(1) < gy[-1] + .004)) | np.isin(I, moved_rows).any(1))[0]
        c0 = count(P, I[sel], part, eye, pts, n); c1 = count(P + MV, I[sel], part, eye, pts, n); out.append(f"{end}: {say(c0)} -> {say(c1)}")
    print(f" {nm}{' (shapes not in the file: ' + ', '.join(missing) + ')' if missing else ''}: " + '; '.join(out), flush=True)
