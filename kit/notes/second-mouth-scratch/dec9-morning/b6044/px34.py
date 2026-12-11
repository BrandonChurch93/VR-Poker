#!/usr/bin/env python3
"""SCRATCH px34.py <kept pose record> <kept window, samples off> <kept window, samples on> <x,y> ... (B6044 (4)): the still against my laying, by files.
For every px of the kept window, at its middle, from the kept pose (the same eye, projection and cover rule as pipeline/mouth/piece_before_skin.py): the nearest
triangle that the flat head's page draws: an all-skin triangle either way round (facing the eye: 'skin front', grey in the flat head; its back: 'skin back', the
cyan draw), a triangle of the piece with no skin point only when it faces the eye ('piece'), a triangle with both ('mixed') and the teeth nodes ('teeth') likewise.
Then, in the still WITH the piece, samples OFF: per class the colours the still shows and how many px each; how many px show their class's commonest colour.
For each named px: its class by the laying, its colour with the samples off and which class's commonest colour that is; its colour with the samples on and the
nearest mix, in quarters, of the three commonest colours of skin front, skin back and piece. A print; no bar; nothing written."""
import sys, json, base64, collections, itertools, numpy as np
J = json.load(open(sys.argv[1])); off = json.load(open(sys.argv[2])); on = json.load(open(sys.argv[3])); named = [tuple(int(v) for v in s.split(',')) for s in sys.argv[4:]]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
x0, y0, w, h = off['x0'], off['y0'], off['w'], off['h']; assert (on['x0'], on['y0'], on['w'], on['h']) == (x0, y0, w, h)
heads = [m for m in J['meshes'] if m.get('part')]
hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); head = max(heads, key=hp)
NAMES = ['piece', 'teeth', 'skin front', 'skin back', 'mixed']; zb = np.full((h, w), 1e9); cl = np.full((h, w), -1, int); tr = np.full((h, w), -1, int); sign = None
for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    if m is head:
        part = dec(m['part'], np.float32).round().astype(int); pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
        near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
        faces = area * sign > 1e-12; kind = np.where(skin, np.where(faces, 2, 3), np.where(piece, 0, 4)); ok = (np.abs(area) > 1e-12) & (skin | faces)
    else: faces = area * sign > 1e-12; kind = np.full(len(I), 1); ok = faces
    lo = np.floor(np.minimum(np.minimum(A, B), C)).astype(int); hi = np.ceil(np.maximum(np.maximum(A, B), C)).astype(int)
    ok &= (hi[:, 0] >= x0) & (lo[:, 0] <= x0 + w - 1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y0 + h - 1)
    for k in np.nonzero(ok)[0]:
        ax0, ay0 = max(lo[k, 0], x0), max(lo[k, 1], y0); ax1, ay1 = min(hi[k, 0], x0 + w - 1), min(hi[k, 1], y0 + h - 1)
        if ax1 < ax0 or ay1 < ay0: continue
        X, Y = np.meshgrid(np.arange(ax0, ax1 + 1) + .5, np.arange(ay0, ay1 + 1) + .5); a, b, c = A[k], B[k], C[k]
        w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); sl = (slice(ay0 - y0, ay1 - y0 + 1), slice(ax0 - x0, ax1 - x0 + 1)); better = ins & (zz < zb[sl])
        zb[sl] = np.where(better, zz, zb[sl]); cl[sl] = np.where(better, kind[k], cl[sl]); tr[sl] = np.where(better, k if m is head else -2, tr[sl])
img = lambda v: np.array(v, int).reshape(h, w, 4)[:, :, :3]; OFF, OFFB, ON, ONB = img(off['with']), img(off['without']), img(on['with']), img(on['without'])
top = {}; agree = 0; total = 0
print(f'window {w} x {h} px from {x0},{y0}; by my laying at the middles: ' + ', '.join(f'{NAMES[k]} {int((cl == k).sum())} px' for k in range(5)) + f', nothing {int((cl < 0).sum())} px')
for k in range(5):
    cs = collections.Counter(map(tuple, OFF[cl == k].tolist()))
    if not cs: continue
    top[k] = cs.most_common(1)[0][0]; n = int((cl == k).sum()); total += n; agree += cs[top[k]]
    print(f'  {NAMES[k]}: the still with the piece, samples off, shows ' + '; '.join(f'{c[0]},{c[1]},{c[2]} at {v} px' for c, v in cs.most_common(4)) + f' ({len(cs)} colours in all)')
print(f'  px that show their class\'s commonest colour: {agree} of {total}')
byc = {}
for k, c in top.items(): byc.setdefault(c, []).append(NAMES[k])
mixk = [k for k in (2, 3, 0) if k in top]
for x, y in named:
    i, j = y - y0, x - x0; k = cl[i, j]; c = tuple(OFF[i, j].tolist()); o = tuple(ON[i, j].tolist())
    best = None
    for q in itertools.product(range(5), repeat=len(mixk)):
        if sum(q) != 4: continue
        mix = sum(np.array(top[kk], float) * qq / 4 for kk, qq in zip(mixk, q)); e = float(np.abs(mix - np.array(o)).max())
        if best is None or e < best[0]: best = (e, q)
    print(f'px {x},{y}: by my laying the page draws at its middle: {NAMES[k] if k >= 0 else "nothing"}' + (f' (triangle {tr[i, j]})' if tr[i, j] >= 0 else '') + f'. Samples OFF, with the piece {c[0]},{c[1]},{c[2]}: ' + (f'the commonest colour of {" and ".join(byc[c])}' if c in byc else 'the commonest colour of no class') + f'; without the piece {",".join(map(str, OFFB[i, j].tolist()))}.')
    print(f'      Samples ON (4), with the piece {o[0]},{o[1]},{o[2]}; without it {",".join(map(str, ONB[i, j].tolist()))}; nearest mix in quarters: ' + ', '.join(f'{NAMES[kk]} {qq}' for kk, qq in zip(mixk, best[1])) + f' (off by {best[0]:.0f} at the most in a channel)')
