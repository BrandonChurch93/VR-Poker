#!/usr/bin/env python3
"""SCRATCH end32.py: where the piece's points stand against the skin beside them, film and rough of the old base, at rest (the head files as they lie) and in the kept
poses of ticks 71 and 100. Per piece point (part not 0): the nearest place on the skin's triangles (skin points only) and the distance to it, signed by that
triangle's own front (its winding as the file gives it; plus = on the front's side). A print; nothing written; no draw. Words: b6035/end32.words.txt."""
import sys, json, base64, numpy as np
sys.path.insert(0, '/tmp/t2d/gl'); import glbio
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
def closest(P, A, B, C):
    """nearest place on each triangle (m) to each point (n): returns the distance (n, m), the place (n, m, 3), and whether it lies in the triangle's inside (n, m)"""
    P = P[:, None, :]; A, B, C = A[None], B[None], C[None]; ab, ac, ap = B - A, C - A, P - A
    d1 = (ab * ap).sum(-1); d2 = (ac * ap).sum(-1); bp = P - B; d3 = (ab * bp).sum(-1); d4 = (ac * bp).sum(-1); cp = P - C; d5 = (ab * cp).sum(-1); d6 = (ac * cp).sum(-1)
    va = d3 * d6 - d5 * d4; vb = d5 * d2 - d1 * d6; vc = d1 * d4 - d3 * d2; den = va + vb + vc; den = np.where(np.abs(den) < 1e-30, 1e-30, den)
    v = vb / den; w = vc / den; Q = A + ab * v[..., None] + ac * w[..., None]; inside = np.ones(v.shape, bool)
    def put(mask, val):
        nonlocal Q, inside
        Q = np.where(mask[..., None], val, Q); inside &= ~mask
    with np.errstate(divide='ignore', invalid='ignore'):
        t = np.clip((d4 - d3) / ((d4 - d3) + (d5 - d6)), 0, 1); put((va <= 0) & ((d4 - d3) >= 0) & ((d5 - d6) >= 0), B + (C - B) * t[..., None])
        t = np.clip(d2 / (d2 - d6), 0, 1); put((vb <= 0) & (d2 >= 0) & (d6 <= 0), A + ac * t[..., None])
        t = np.clip(d1 / (d1 - d3), 0, 1); put((vc <= 0) & (d1 >= 0) & (d3 <= 0), A + ab * t[..., None])
    put((d6 >= 0) & (d5 <= d6), np.broadcast_to(C, Q.shape)); put((d3 >= 0) & (d4 <= d3), np.broadcast_to(B, Q.shape)); put((d1 <= 0) & (d2 <= 0), np.broadcast_to(A, Q.shape))
    d = np.linalg.norm(P - Q, axis=-1); return np.where(np.isnan(d), np.inf, d), Q, inside   # SECOND RUN, the one thing changed: a triangle with no area gave no distance (nan) and was taken as the nearest; it is now passed over
def read(P, I, part, rows):
    skin = (part[I] == 0).all(1); S = I[skin]; sk = np.nonzero(skin)[0]; lo, hi = P[rows].min(0) - .03, P[rows].max(0) + .03
    near = ((P[S].max(1) >= lo) & (P[S].min(1) <= hi)).all(1); S = S[near]; sk = sk[near]; A, B, C = P[S[:, 0]], P[S[:, 1]], P[S[:, 2]]; N = np.cross(B - A, C - A); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-30)[:, None]
    out = {}
    for s in range(0, len(rows), 64):
        r = rows[s:s + 64]; d, Q, ins = closest(P[r], A, B, C); k = d.argmin(1); j = np.arange(len(r)); sg = np.sign(((P[r] - Q[j, k]) * N[k]).sum(1)); sg[sg == 0] = 1
        for i, row in enumerate(r): out[int(row)] = (float(sg[i] * d[i, k[i]]), int(sk[k[i]]), bool(ins[i, k[i]]))
    return out
NAMED = {'film': [12224, 12201, 12202, 12200, 12177, 12455, 12456, 12457, 12458, 12490, 12491, 12492, 12493, 12494, 12495, 12497], 'rough': None}
for tier, glb, keep in (('film', '/tmp/s113/base.film.glb', '/tmp/l31/keep_film/film'), ('rough', '/tmp/s113/base.rough.glb', '/tmp/l17/far_keep/rough')):
    g, b = glbio.load(glb); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float).reshape(-1, 3); I = D['idx']; pk = [k for k in D['attrs'] if 'PART' in k.upper()][0]; part = D['attrs'][pk].round().astype(int).ravel()
    rows = np.nonzero(part != 0)[0]; named = NAMED[tier] or sorted(set(I[[11811, 11816, 11817]].ravel().tolist())); res = {'rest': read(P0, I, part, rows)}; scale = None
    for tick in (71, 100):
        J = json.load(open(f'{keep}.pose.on.{tick}.json')); heads = [m for m in J['meshes'] if m.get('part')]
        hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); m = max(heads, key=hp)
        W = dec(m['world'], np.float32).reshape(-1, 3).astype(float); assert len(W) == len(P0) and (dec(m['index'], np.uint32).reshape(-1, 3) == I).all(), 'the record and the file do not agree in rows'
        M = np.array(m['matrixWorld']).reshape(4, 4).T; scale = [round(float(np.linalg.norm(M[:3, c])), 4) for c in range(3)]; res[tick] = read(W, I, part, rows)
    print(f'{tier}: {len(P0)} points, {len(I)} triangles, the piece\'s points (part not 0) {len(rows)}; the mesh\'s own scale in the room {scale} (1 = the file\'s unit is the room\'s metre; 0.001 of it = 1 mm)')
    for key in ('rest', 71, 100):
        v = np.array([res[key][int(r)][0] for r in rows]) * 1000; ins = np.array([res[key][int(r)][2] for r in rows]); far = rows[np.argsort(-v)[:10]]
        print(f'  {"at rest" if key == "rest" else "tick %d" % key}: piece points on the front\'s side of their nearest skin triangle by more than 0.1 mm: {int((v > .1).sum())} of {len(rows)} (nearest place in a triangle\'s inside at {int(((v > .1) & ins).sum())} of them); the ten farthest: ' + ', '.join(f'row {int(r)} part {part[r]} {res[key][int(r)][0] * 1000:+.2f} mm' for r in far))
    print(f'  the named rows (mm at rest | tick 71 | tick 100; skin triangle of the nearest place at tick 71; "in" = the place lies in the triangle\'s inside, "edge" = on its edge or corner):')
    for r in named:
        if part[r] == 0: print(f'    row {r}: a skin point'); continue
        a, t1, t2 = res['rest'][r], res[71][r], res[100][r]; print(f'    row {r} part {part[r]}: {a[0] * 1000:+.2f} {"in" if a[2] else "edge"} | {t1[0] * 1000:+.2f} {"in" if t1[2] else "edge"} | {t2[0] * 1000:+.2f} {"in" if t2[2] else "edge"}; skin {t1[1]}')
