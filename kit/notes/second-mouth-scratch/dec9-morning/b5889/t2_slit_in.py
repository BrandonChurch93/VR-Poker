"""SCRATCH t2_slit_in.py, second rule (the first, by depth alone, did not hold and its print was used nowhere; B5905 (6), a read, no bar): the lips' gap at the slit's columns, read by
files in the page's pose at one tick, in the file read and in the HEAD'S OWN file (the file the fit reads, before the fit; its own points and triangles), posed with the same weights by name.
  python3 -B t2_slit_in.py <dir of the kept reads> <tier> <way> <tick> <glbio dir> <the file read (glb)> <the head's own file (glb)>
Skin in the file read: head triangles whose 3 points carry _PART 0. Skin in the head's own file: its triangles whose 3 points are each the mate of a skin point of the file read (the same
TEXCOORD_0 to 1e-6 and the nearest place, at most 1.01 mm off, since the fit moves a skin point by at most 1.0 mm; doubles of a mate, same TEXCOORD_0 and same place, count with it); every other triangle of it is its old inside.
One rule for both: at a px's middle, the nearest triangle that faces the eye is skin, or it is not (old inside, piece, or nothing). Per column: the px that are not skin and have skin both
above and below them within the rows read. The head draw alone, teeth draws left out of both. Judges no look."""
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
from scipy.spatial import cKDTree
gb, bb = glbio.load(fb); Ab = glbio.read_draw(gb, bb, 'head')['attrs']; gi, bi = glbio.load(fi); Ai = glbio.read_draw(gi, bi, 'head')['attrs']
partb = np.round(Ab['_PART'][:, 0]).astype(int); sk = np.nonzero(partb == 0)[0]; UVb, UVi = Ab['TEXCOORD_0'].astype(float), Ai['TEXCOORD_0'].astype(float)
Tu = cKDTree(UVi); kept = np.zeros(len(Pi), bool); nomate = 0; far = 0.0
for k in sk:
    c = Tu.query_ball_point(UVb[k], 1e-6)
    if not c: nomate += 1; continue
    dd = np.sqrt(((Pi[c] - Pb[k]) ** 2).sum(1)); j = int(np.argmin(dd))
    if dd[j] > 0.00101: nomate += 1; continue
    for c_ in c:
        if dd[c.index(c_)] <= dd[j] + 1e-7: kept[c_] = True  # every double of the mate (the same TEXCOORD_0 and the same place) is skin too
    far = max(far, float(dd[j]))
ski = kept[Ii].all(1); skb = (partb[Ih] == 0).all(1)
print('skin points of the file read %d; with no mate in the head\'s own file %d; the farthest mate %.3f mm; skin triangles: the file read %d, the head\'s own file %d of %d (its old inside %d)' % (len(sk), nomate, far * 1000, int(skb.sum()), int(ski.sum()), len(Ii), int((~ski).sum())))
xs = sorted(set(p['x'] for p in px)); xa, xb = min(xs) - 12, max(xs) + 6; ya, yb = min(p['y'] for p in px) - 8, max(p['y'] for p in px) + 8
def kinds(Wp, I, isskin):
    d = Wp - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1); A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0]); near = np.abs(A - np.array([(xa + xb) / 2, (ya + yb) / 2])).max(1) < 80
    sign = 1 if (area[near & isskin] > 0).sum() > (area[near & isskin] < 0).sum() else -1; keep = np.nonzero(near & (area * sign > 1e-12))[0]; A, B, C, ar, Ik, sk_ = A[keep], B[keep], C[keep], area[keep], I[keep], isskin[keep]
    out = np.zeros((yb - ya + 1, xb - xa + 1), int); zo = np.full(out.shape, np.nan)
    for y in range(ya, yb + 1):
        for x in range(xa, xb + 1):
            X, Y = x + .5, y + .5; w0 = ((B[:, 0] - X) * (C[:, 1] - Y) - (B[:, 1] - Y) * (C[:, 0] - X)) / ar; w1 = ((C[:, 0] - X) * (A[:, 1] - Y) - (C[:, 1] - Y) * (A[:, 0] - X)) / ar; w2 = 1 - w0 - w1
            ok = np.nonzero((w0 >= 0) & (w1 >= 0) & (w2 >= 0))[0]
            if not len(ok): continue
            zz = 1 / (w0[ok] / z[Ik[ok, 0]] + w1[ok] / z[Ik[ok, 1]] + w2[ok] / z[Ik[ok, 2]]); m = int(np.argmin(zz)); out[y - ya, x - xa] = 2 if sk_[ok[m]] else 1; zo[y - ya, x - xa] = zz[m]
    return out, zo
for lab, Wp, I, isk in (('the file read (as the page poses it)', Wd, Ih, skb), ('the head\'s own file, the same weights', Wi, Ii, ski)):
    K, Z = kinds(Wp, I, isk); row = []; tot = 0; mm = 2 * t / H * 1000 * float(np.nanmin(Z))
    for x in range(xa, xb + 1):
        col = K[:, x - xa]; s_ = np.nonzero(col == 2)[0]; n = 0; ys = []
        if len(s_) >= 2:
            for y_ in range(s_.min(), s_.max() + 1):
                if col[y_] != 2: n += 1; ys.append(ya + y_)
        tot += n; row.append('%d: %d%s' % (x, n, '' if not n else ' (y %d to %d%s)' % (min(ys), max(ys), ', nothing at %d' % sum(1 for y_ in ys if col[y_ - ya] == 0) if any(col[y_ - ya] == 0 for y_ in ys) else '')))
    print('%s: px that are not skin with skin above and below, per column, rows y %d to %d (1 px is %.3f mm there): %s; in all %d px, the most in a column %d px or %.2f mm' % (lab, ya, yb, mm, '; '.join(row), tot, max(int(r_.split(': ')[1].split(' ')[0]) for r_ in row), mm * max(int(r_.split(': ')[1].split(' ')[0]) for r_ in row)))
