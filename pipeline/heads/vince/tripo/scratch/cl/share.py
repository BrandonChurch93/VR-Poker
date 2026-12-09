"""scratch stand-in of the faces' owner's rest share (his B3107 trace): straight on along the head's +z (orthographic here, his is 13.3 degrees at 1.12 m), at rest, no shapes: the open eye = the px where the ball shows; the middle row of that mask; share = (the dark disc's middle on the row - the row's first px) / the row's width. share.py <glb> ... | share.py his <glb for the balls' places>"""
import sys, numpy as np; sys.path.insert(0, '/tmp/vh/cl'); import disc
half = 0.03; pxm = 20000
def row(open_, dark, tag, CX=0, CY=0):
    ys = np.nonzero(open_.any(1))[0]; out = []
    for nm, y in (('middle of top and bottom', (ys.min() + ys.max()) // 2), ('row of the mask\'s weight', int(round(np.nonzero(open_)[0].mean())))):
        xs = np.nonzero(open_[y])[0]; dx = np.nonzero(dark[y] & open_[y])[0]
        if len(dx): print('   ABS', tag[:60], nm, 'row y %.2f | open from x %.2f to %.2f | dark from %.2f to %.2f, middle %.2f (thousandths of the file\'s unit, head frame)' % ((CY + half - (y + .5) / pxm) * 1e3, (CX - half + xs.min() / pxm) * 1e3, (CX - half + (xs.max() + 1) / pxm) * 1e3, (CX - half + dx.min() / pxm) * 1e3, (CX - half + (dx.max() + 1) / pxm) * 1e3, (CX - half + (dx.min() + dx.max() + 1) / 2 / pxm) * 1e3))
        if len(dx) == 0: out.append('%s: no dark' % nm); continue
        mid = (dx.min() + dx.max()) / 2; out.append('%s: share %.3f (width %.2f mm, disc on the row %.2f mm, disc\'s middle %.2f mm from the first px)' % (nm, (mid - xs.min()) / (xs.max() - xs.min() + 1), (xs.max() - xs.min() + 1) / pxm * 1e3, (dx.max() - dx.min() + 1) / pxm * 1e3, (mid - xs.min()) / pxm * 1e3))
    # over all rows: the dark's weight middle against the mask's first and last column
    xs = np.nonzero(open_.any(0))[0]; dxa = np.nonzero((dark & open_).any(0))[0]; cx = np.nonzero(dark & open_)[1].mean()
    yy, xx = np.nonzero(dark & open_); oy, ox = np.nonzero(open_); print('   CEN', tag[:58], 'dark\'s weight middle x %.2f y %.2f | open\'s weight middle x %.2f y %.2f | open x %.2f to %.2f, y %.2f to %.2f | dark x %.2f to %.2f, y %.2f to %.2f' % ((CX - half + (xx.mean() + .5) / pxm) * 1e3, (CY + half - (yy.mean() + .5) / pxm) * 1e3, (CX - half + (ox.mean() + .5) / pxm) * 1e3, (CY + half - (oy.mean() + .5) / pxm) * 1e3, (CX - half + ox.min() / pxm) * 1e3, (CX - half + (ox.max() + 1) / pxm) * 1e3, (CY + half - (oy.max() + 1) / pxm) * 1e3, (CY + half - oy.min() / pxm) * 1e3, (CX - half + xx.min() / pxm) * 1e3, (CX - half + (xx.max() + 1) / pxm) * 1e3, (CY + half - (yy.max() + 1) / pxm) * 1e3, (CY + half - yy.min() / pxm) * 1e3))
    print(tag, '| open px', int(open_.sum()), 'dark px', int((dark & open_).sum()), '|', ' | '.join(out), '| whole mask: dark\'s weight middle share %.3f' % ((cx - xs.min()) / (xs.max() - xs.min() + 1)), flush=True)
if sys.argv[1] == 'his':
    z = np.load('/home/user/workspace/VR-Poker/out/work/vince_tripo/eebeafb8/cache/his.npz'); zn = np.load('/home/user/workspace/VR-Poker/out/work/vince_tripo/eebeafb8/cache/his_net.npz')
    H = z['H'].astype(np.float64); kind = z['kind']; C = z['C'].astype(np.float64); tri = zn['tri'].astype(int); M = disc.load(sys.argv[2]); n = int(2 * half * pxm)
    for name in ('eyeball_R', 'eyeball_L'):
        c = M[name]['t']; near = (np.abs(H[:, 0] - c[0]) < half * 1.2) & (np.abs(H[:, 1] - c[1]) < half * 1.2) & (H[:, 2] > c[2] - 0.01); Tn = tri[near[tri].all(1)]; eyeT = (kind[Tn] == 5).sum(1) >= 2
        X = (H[:, 0] - c[0] + half) * pxm; Y = (c[1] + half - H[:, 1]) * pxm; Z = H[:, 2]; zb = np.full((n, n), -1e9); who = np.full((n, n), -1)
        for ti, t in enumerate(Tn):
            xs = X[t]; ys = Y[t]; zs = Z[t]; xa, xb = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), n - 1)); ya, yb = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), n - 1))
            if xb < xa or yb < ya: continue
            d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
            if abs(d) < 1e-12: continue
            gx, gy = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
            l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d; l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d; l2 = 1 - l0 - l1
            m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); zz = l0 * zs[0] + l1 * zs[1] + l2 * zs[2]; sub = zb[ya:yb + 1, xa:xb + 1]; m &= zz > sub; sub[m] = zz[m]; who[ya:yb + 1, xa:xb + 1][m] = ti
        open_ = (who >= 0) & eyeT[np.maximum(who, 0)]; lum = np.where(who >= 0, C[Tn[np.maximum(who, 0)]].mean(2 if False else -2) @ np.array([0.2126, 0.7152, 0.0722]), 255.0)
        v = lum[open_]; lo = v.min(); p85 = np.percentile(v, 85); thr = lo + 0.45 * (p85 - lo); dark = lum < thr
        row(open_, dark, 'his file as it came, %s (%s), eye = the kinds\' 5, dark under Lum %.0f (lo %.0f, p85 %.0f)' % ('picture-left' if c[0] < 0 else 'picture-right', name, thr, lo, p85), c[0], c[1])
else:
    for src in sys.argv[1:]:
        M = disc.load(src)
        for name in ('eyeball_R', 'eyeball_L'):
            b = M[name]; L = b['local']; r = np.linalg.norm(L, axis=1); key = {}
            for i, p in enumerate(L): key.setdefault(tuple(np.round(p, 6)), []).append(i)
            D = L[[l[0] for l in key.values() if len(l) > 1]]; nn = np.linalg.solve(D.T @ D, D.sum(0)); ax = nn / np.linalg.norm(nn); rim = float(np.degrees(np.arccos(np.clip(D @ ax / np.linalg.norm(D, axis=1), -1, 1))).max())
            inside = np.degrees(np.arccos(np.clip(L @ ax / r, -1, 1))) <= rim + 1e-3; T = b['tris']; dT = T[inside[T].all(1)]; c = b['t']; others = [(v['world'], v['tris']) for k, v in M.items() if k != name]
            full = disc.zbuf(others + [(b['world'], T[~inside[T].all(1)]), (b['world'], dT)], c[0], c[1], half, pxm); k = len(others) + 1
            row(full >= k - 1, full == k, '%s, %s (%s), disc = inside the rim ring' % ('/'.join(src.split('/')[-2:]), 'picture-left' if c[0] < 0 else 'picture-right', name), c[0], c[1])
