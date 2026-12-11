#!/usr/bin/env python3
"""SCRATCH px40.py <kept pose record> <kept window, samples off> [<x,y> ...] (B6059 (4)): px34.py's laying, twice, by files. For every px of the kept window, at its middle,
from the kept pose: (E) the nearest triangle with his skin drawn EITHER way round (px34's rule: a skin triangle's back is class 'skin back'); (F) the nearest with FRONTS
ALONE (no triangle with its back to the eye is drawn at all). Classes: piece, teeth, skin front, skin back, mixed, nothing. Prints the classes' counts by each rule, the px
where the two rules part (the DECIDING px) by what F says is there, and, in the window's still WITH the piece, samples off, the colours shown at the deciding px and at all
px by F's class. For each named px: both classes and the still's colour. A print; no bar; nothing written."""
import sys, json, base64, collections, numpy as np
J = json.load(open(sys.argv[1])); off = json.load(open(sys.argv[2])); named = [tuple(int(v) for v in s.split(',')) for s in sys.argv[3:]]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
x0, y0, w, h = off['x0'], off['y0'], off['w'], off['h']
heads = [m for m in J['meshes'] if m.get('part')]
hp = lambda m: int((dec(m['part'], np.float32).round().astype(int)[dec(m['index'], np.uint32).reshape(-1, 3)] != 0).all(1).sum()); head = max(heads, key=hp)
NAMES = ['piece', 'teeth', 'skin front', 'skin back', 'mixed']
def lay(either):
    zb = np.full((h, w), 1e9); cl = np.full((h, w), -1, int); tr = np.full((h, w), -1, int); sign = None
    for m in [head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]:
        P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
        d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
        A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        if m is head:
            part = dec(m['part'], np.float32).round().astype(int); pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1)
            near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
            faces = area * sign > 1e-12; kind = np.where(skin, np.where(faces, 2, 3), np.where(piece, 0, 4)); ok = (np.abs(area) > 1e-12) & ((skin | faces) if either else faces)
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
    return cl, tr
nm = lambda k: NAMES[k] if k >= 0 else 'nothing'
E_, tE = lay(True); F_, tF = lay(False); OFF = np.array(off['with'], int).reshape(h, w, 4)[:, :, :3]; dif = E_ != F_
cnt = lambda c: ', '.join(f'{nm(k)} {int((c == k).sum())}' for k in (0, 1, 2, 3, 4, -1))
print(f'window {w} x {h} px from {x0},{y0}. (E) skin either way round: {cnt(E_)}. (F) fronts alone: {cnt(F_)}.')
print(f'DECIDING px (the two rules part): {int(dif.sum())}; by what (F) says is there: ' + ', '.join(f'{nm(k)} {int((dif & (F_ == k)).sum())}' for k in (0, 1, 2, 4, -1)))
ys, xs = np.nonzero(dif & (F_ == 0)); print('  deciding px where (F) says the piece: ' + ' '.join(f'{x0 + x},{y0 + y}' for y, x in zip(ys, xs)))
print('THE STILL with the piece, samples off, at the deciding px, by (F)\'s class:')
for k in (0, 1, 2, 4, -1):
    cs = collections.Counter(map(tuple, OFF[dif & (F_ == k)].tolist()))
    if cs: print(f'  {nm(k)}: ' + '; '.join(f'{c[0]},{c[1]},{c[2]} at {v} px' for c, v in cs.most_common(5)))
print('THE STILL at every px of the window, by (F)\'s class:')
for k in (0, 1, 2, 4, -1):
    cs = collections.Counter(map(tuple, OFF[F_ == k].tolist()))
    if cs: print(f'  {nm(k)}: ' + '; '.join(f'{c[0]},{c[1]},{c[2]} at {v} px' for c, v in cs.most_common(5)) + f' ({len(cs)} colours)')
for x, y in named:
    i, j = y - y0, x - x0; c = OFF[i, j].tolist()
    print(f'px {x},{y}: (E) {nm(E_[i, j])}' + (f' (triangle {tE[i, j]})' if tE[i, j] >= 0 else '') + f'; (F) {nm(F_[i, j])}' + (f' (triangle {tF[i, j]})' if tF[i, j] >= 0 else '') + f'; the still shows {c[0]},{c[1]},{c[2]}')
