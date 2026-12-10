"""NOT TO USE AS IT STANDS (read at 9:07 AM MT, Dec 10): its rule does not hold. In these columns the skin below the slit stands more than 2.0 mm farther from the eye than the skin above,
so the rule counts skin as "behind the lips" (10 px a column where the page's own read has 0 to 4). Its print is pushed nowhere and named in no row.
SCRATCH t2_slit_in.py (B5905 (6), a read, no bar): the lips' gap at the slit's columns, read by files in the page's pose at one tick, in the file read and in the HEAD'S OWN file
(the file the fit reads, before the fit; its own points and triangles), posed with the same weights by the shapes' names.
  python3 -B t2_slit_in.py <dir of the kept reads> <tier> <way> <tick> <glbio dir> <the file read (glb)> <the head's own file (glb)>
One rule for both: in a column, a px is "behind the lips" when at its middle nothing faces the eye or the nearest triangle that faces the eye stands more than 2.0 mm farther than the
nearest skin of the lips in that column's rows (the least depth in the column over the rows read). The head draw alone, teeth draws left out of both. Judges no look."""
import sys, json, base64, glob, os, numpy as np
np.seterr(all='ignore')
D, tier, way, tick, gdir, fb, fi = sys.argv[1:8]; sys.path.insert(0, gdir); import glbio
J = json.load(open(os.path.join(D, 'pose.%s.%s.%s.json' % (tier, way, tick)))); dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
px = [p for f_ in sorted(glob.glob(os.path.join(D, 'slit.%s.%s.%s.*.json' % (tier, way, tick)))) for p in json.load(open(f_))]
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
def load(p):
    g, b = glbio.load(p); Dr = glbio.read_draw(g, b, 'head'); return Dr['attrs']['POSITION'].astype(float), Dr['names'], [t_.reshape(-1, 3).astype(float) for t_ in Dr['targets']], np.asarray(Dr['idx']).reshape(-1, 3).astype(int)
Pb, Nb, Tb, Ib = load(fb); Pi, Ni, Ti, Ii = load(fi)
head = max([m for m in J['meshes'] if m.get('part')], key=lambda m: len(base64.b64decode(m['index']))); Wd = dec(head['world'], np.float32).reshape(-1, 3).astype(float); Ih = dec(head['index'], np.uint32).reshape(-1, 3).astype(int)
still = np.max([np.abs(T_).max(1) for T_ in Tb], 0) < 1e-9; a0, b0 = Pb[still].mean(0), Wd[still].mean(0)
U, S, Vt = np.linalg.svd((Pb[still] - a0).T @ (Wd[still] - b0)); dsg = np.sign(np.linalg.det(Vt.T @ U.T)); Rm = Vt.T @ np.diag([1, 1, dsg]) @ U.T; sc = (S * [1, 1, dsg]).sum() / ((Pb[still] - a0) ** 2).sum()
loc = ((Wd - b0) @ Rm) / sc + a0; wts, *_ = np.linalg.lstsq(np.stack([T_.reshape(-1) for T_ in Tb], 1), (loc - Pb).reshape(-1), rcond=None); wn = dict(zip(Nb, wts))
print('shapes of the head\'s own file: %d; of the weights over 0.01 at this tick, names it does not hold: %s' % (len(Ni), ', '.join(n_ for n_, w_ in wn.items() if abs(w_) > 0.01 and n_ not in Ni) or 'none'))
Wi = ((Pi + sum(wn.get(n_, 0) * T_ for n_, T_ in zip(Ni, Ti)) - a0) * sc) @ Rm.T + b0
xs = sorted(set(p['x'] for p in px)); xa, xb = min(xs) - 12, max(xs) + 6; ya, yb = min(p['y'] for p in px) - 8, max(p['y'] for p in px) + 8
def depth(Wp, I):
    d = Wp - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1); A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0]); near = np.abs(A - np.array([(xa + xb) / 2, (ya + yb) / 2])).max(1) < 80
    sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1; keep = np.nonzero(near & (area * sign > 1e-12))[0]; A, B, C, ar, Ik = A[keep], B[keep], C[keep], area[keep], I[keep]
    out = np.full((yb - ya + 1, xb - xa + 1), np.inf)
    for y in range(ya, yb + 1):
        for x in range(xa, xb + 1):
            X, Y = x + .5, y + .5; w0 = ((B[:, 0] - X) * (C[:, 1] - Y) - (B[:, 1] - Y) * (C[:, 0] - X)) / ar; w1 = ((C[:, 0] - X) * (A[:, 1] - Y) - (C[:, 1] - Y) * (A[:, 0] - X)) / ar; w2 = 1 - w0 - w1
            ok = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if ok.any(): out[y - ya, x - xa] = (1 / (w0[ok] / z[Ik[ok, 0]] + w1[ok] / z[Ik[ok, 1]] + w2[ok] / z[Ik[ok, 2]])).min()
    return out
for lab, Wp, I in (('the file read (as the page poses it)', Wd, Ih), ('the head\'s own file, the same weights', Wi, Ii)):
    Z = depth(Wp, I); row = []
    for x in range(xa, xb + 1):
        col = Z[:, x - xa]; lip = col[np.isfinite(col)].min(); behind = (~np.isfinite(col)) | (col > lip + 0.002); ys = np.nonzero(behind)[0]
        row.append('%d: %d%s' % (x, int(behind.sum()), '' if not len(ys) else ' (y %d to %d%s)' % (ya + ys.min(), ya + ys.max(), ', nothing at %d' % int((~np.isfinite(col)).sum()) if (~np.isfinite(col)).any() else '')))
    tot = sum(int(s_.split(': ')[1].split(' ')[0]) for s_ in row); print('%s: px behind the lips per column, rows y %d to %d (1 px is %.3f mm there): %s; in all %d px' % (lab, ya, yb, 2 * t / H * 1000 * float(Z[np.isfinite(Z)].min()), '; '.join(row), tot))
