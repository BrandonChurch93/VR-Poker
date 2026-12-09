"""scratch: in Brandon's file as it came (the build's cache of it, in the head's frame): straight on along +z, the px of his painted eye (kind 5) that lie inside the cone of each ball's disc (the ring's axis and rim angle of the pair), over the px of the ball's disc drawn alone."""
import sys, numpy as np; sys.path.insert(0, '/tmp/vh/cl'); import disc
z = np.load('/home/user/workspace/VR-Poker/out/work/vince_tripo/eebeafb8/cache/his.npz'); zn = np.load('/home/user/workspace/VR-Poker/out/work/vince_tripo/eebeafb8/cache/his_net.npz')
H = z['H'].astype(np.float64); kind = z['kind']; C = z['C']; tri = zn['tri'].astype(int)
M = disc.load(sys.argv[1]); half = 0.03; pxm = 20000; n = int(2 * half * pxm)
for name in ('eyeball_L', 'eyeball_R'):
    b = M[name]; L = b['local']; r = np.linalg.norm(L, axis=1); key = {}
    for i, p in enumerate(L): key.setdefault(tuple(np.round(p, 6)), []).append(i)
    D = L[[l[0] for l in key.values() if len(l) > 1]]; nn = np.linalg.solve(D.T @ D, D.sum(0)); ax = nn / np.linalg.norm(nn); rim = float(np.degrees(np.arccos(np.clip(D @ ax / np.linalg.norm(D, axis=1), -1, 1))).max())
    ang = np.degrees(np.arccos(np.clip(L @ ax / r, -1, 1))); inside = ang <= rim + 1e-3; T = b['tris']; dT = T[inside[T].all(1)]; c = b['t']; axw = b['R'] @ ax; rad = float(np.linalg.norm(D, axis=1).mean())
    alone = disc.zbuf([(b['world'], dT)], c[0], c[1], half, pxm); n_alone = int((alone >= 0).sum())
    near = (np.abs(H[:, 0] - c[0]) < half * 1.2) & (np.abs(H[:, 1] - c[1]) < half * 1.2) & (H[:, 2] > c[2] - 0.01); Tn = tri[near[tri].all(1)]
    # raster his surface with depth kept, eye triangles apart from the rest
    eyeT = (kind[Tn] == 5).sum(1) >= 2
    X = (H[:, 0] - c[0] + half) * pxm; Y = (c[1] + half - H[:, 1]) * pxm; Z = H[:, 2]; zb = np.full((n, n), -1e9); who = np.full((n, n), -1)
    for ti, t in enumerate(Tn):
        xs = X[t]; ys = Y[t]; zs = Z[t]; xa, xb = int(max(np.floor(xs.min()), 0)), int(min(np.ceil(xs.max()), n - 1)); ya, yb = int(max(np.floor(ys.min()), 0)), int(min(np.ceil(ys.max()), n - 1))
        if xb < xa or yb < ya: continue
        d = (ys[1] - ys[2]) * (xs[0] - xs[2]) + (xs[2] - xs[1]) * (ys[0] - ys[2])
        if abs(d) < 1e-12: continue
        gx, gy = np.meshgrid(np.arange(xa, xb + 1) + 0.5, np.arange(ya, yb + 1) + 0.5)
        l0 = ((ys[1] - ys[2]) * (gx - xs[2]) + (xs[2] - xs[1]) * (gy - ys[2])) / d; l1 = ((ys[2] - ys[0]) * (gx - xs[2]) + (xs[0] - xs[2]) * (gy - ys[2])) / d; l2 = 1 - l0 - l1
        m = (l0 >= 0) & (l1 >= 0) & (l2 >= 0); zz = l0 * zs[0] + l1 * zs[1] + l2 * zs[2]; sub = zb[ya:yb + 1, xa:xb + 1]; m &= zz > sub
        sub[m] = zz[m]; who[ya:yb + 1, xa:xb + 1][m] = ti
    seen = who >= 0; iy, ix = np.nonzero(seen); px = np.stack([ix / pxm + c[0] - half + 0.5 / pxm, c[1] + half - (iy + 0.5) / pxm, zb[iy, ix]], 1) - c
    a = np.degrees(np.arccos(np.clip(px @ axw / np.linalg.norm(px, axis=1), -1, 1))); iseye = eyeT[who[iy, ix]]; incone = a <= rim
    lum = (C[Tn[who[iy, ix]]].mean(1) @ np.array([0.2126, 0.7152, 0.0722]))
    print(name, 'rim deg %.2f, ring radius mm %.2f' % (rim, 1e3 * rad), '| triangles near', len(Tn), 'of them eye', int(eyeT.sum()), '| px of his painted eye seen', int(iseye.sum()), '| of them inside the disc\'s cone', int((iseye & incone).sum()), '| disc alone', n_alone,
          '| share %.3f' % ((iseye & incone).sum() / n_alone), '| of those dark (Lum under 110): %d, share %.3f' % (int((iseye & incone & (lum < 110)).sum()), (iseye & incone & (lum < 110)).sum() / n_alone), '| eye px outside the cone that are dark:', int((iseye & ~incone & (lum < 110)).sum()), flush=True)
    np.save('/tmp/vh/cl/his_%s.npy' % name, np.stack([who >= 0, np.zeros((n, n), bool)]))
