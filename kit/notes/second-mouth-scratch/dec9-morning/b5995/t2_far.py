#!/usr/bin/env python3
"""SCRATCH t2_far.py <glbio dir> <base rough glb> <part glb> <far_keep dir> <points, comma> <near record.json>...   (B5995 (4b))
By files and kept records alone: no build, no draw, nothing written, no trial; a read that rules nothing.
THE FAR EYE: the records my far test kept in one draw of the base's rough (rough.pose.on.<tick>.json: eye, aim, angle, px, every posed point in
the room, the head mesh's place in the room, the shapes' weights; rough.before.on.<tick>.json: the row's own class px). Check printed first, per
tick: the head's points laid by me from the glb (rest + weights x shapes, through the mesh's place) beside the record's own posed points.
THE CLASS, by the row's own rule as pipeline/mouth/piece_before_skin.py words it, laid again here and read over a BOX in place of the row's "px
where the piece shows" (which only a draw gives): at a px's middle, of the triangles that face the eye, the nearest of the piece (no skin point) is
nearer than the nearest of the teeth and than the nearest of the skin (skin points only), and that skin lies under 50 mm behind. The box: the
row's own class px and the moved point's px, 15 px more each way (ticks 40 and 125, where the row has none: the point's px, 20 px each way).
Check printed: how many of the row's own class px my rule finds on the base, and how many more px the box holds.
THE NEAR EYES: the base's four kept stills' records; a box of 20 px each way about the point, read at 16 places a px (4 x 4, each at its cell's
middle), since the thing looked for is a thin triangle that px middles miss. A place is TAKEN when skin is the nearest triangle facing the eye on
the base and a triangle that holds the moved point is the nearest facing the eye after the move. Printed: the px with one taken place or more
(touched), and the taken places in sixteenths of a px. The facing is taken from the skin itself, as the row does (t2_which.py and t2_sweep.py
had it the wrong way round: PUT_RIGHT.facing.txt). The teeth are not laid there. A check line prints the px the closed part's own move touches
at the first near eye, to set beside the 13 px that differ in the stills.
THE MOVES: each named point alone, laid 0.5, 1, 2, 3, 4 mm along the head's own axes (x to his left, y up, z to his front), both ways, and along
the closed part's line (the part glb's place of 6714 less the base's). One line a move. Last: the moves that take px from the class at ticks 71 and
100, lay no class px at ticks 40 and 125, lay no new class px in any box, and touch no more than 1 px at each near eye."""
import json, sys, base64, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
g, b = glbio.load(sys.argv[2]); D = glbio.read_draw(g, b, 'head'); P0 = D['attrs']['POSITION'].astype(float); T = D['idx'].reshape(-1, 3).astype(int)
part = np.round(D['attrs']['_PART'].reshape(len(P0), -1)[:, 0]).astype(int); pt = part[T]; kind = np.where((pt == 0).all(1), 2, np.where((pt != 0).all(1), 0, -1))
g2, b2 = glbio.load(sys.argv[3]); line = glbio.read_draw(g2, b2, 'head')['attrs']['POSITION'].astype(float)[6714] - P0[6714]; line /= np.linalg.norm(line)
keep = sys.argv[4]; points = [int(v) for v in sys.argv[5].split(',')]; nears = sys.argv[6:]
dec = lambda s, ty: np.frombuffer(base64.b64decode(s), ty)
def shaped(w):
    P = P0.copy()
    for n, v in w.items():
        if n in D['names'] and v: P += v * D['targets'][D['names'].index(n)].reshape(-1, 3)
    return P
def eyeof(eye, aim, fov, W, H):
    f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
    def px(Q):
        d = Q - eye; z = d @ f; return np.c_[W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2), z]
    return px
def nearest(S, I, K, box, sign, G=1):
    """per place of the box (G x G places a px, each at its cell's middle): the nearest triangle that faces the eye, its depth and number, for each kind in K"""
    x0, y0, x1, y1 = box; A, B, C = S[I[:, 0]], S[I[:, 1]], S[I[:, 2]]; lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    ok = np.flatnonzero((area * sign > 1e-12) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1 + 1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1 + 1))
    h, w = (y1 - y0 + 1) * G, (x1 - x0 + 1) * G; out = {k: (np.full((h, w), 1e9), np.full((h, w), -1, int)) for k in set(K.tolist())}
    for k in ok:
        a, bb, c = A[k], B[k], C[k]
        jx0 = max(int(np.floor((lo[k, 0] - x0) * G)), 0); jx1 = min(int(np.ceil((hi[k, 0] - x0) * G)), w - 1); jy0 = max(int(np.floor((lo[k, 1] - y0) * G)), 0); jy1 = min(int(np.ceil((hi[k, 1] - y0) * G)), h - 1)
        if jx1 < jx0 or jy1 < jy0: continue
        X, Y = np.meshgrid(x0 + (np.arange(jx0, jx1 + 1) + .5) / G, y0 + (np.arange(jy0, jy1 + 1) + .5) / G)
        w0 = ((bb[0] - X) * (c[1] - Y) - (bb[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = np.where(ins, 1 / (w0 / a[2] + w1 / bb[2] + w2 / c[2]), 1e9); zb, tb = out[int(K[k])]; sl = (slice(jy0, jy1 + 1), slice(jx0, jx1 + 1)); better = zz < zb[sl]
        zb[sl] = np.where(better, zz, zb[sl]); tb[sl] = np.where(better, k, tb[sl])
    return out
def signof(S, mid):
    A, B, C = S[T[:, 0]], S[T[:, 1]], S[T[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    nr = (kind == 2) & (np.abs(A[:, :2] - mid).max(1) < 60); return 1 if (area[nr] > 0).sum() > (area[nr] < 0).sum() else -1
FAR = {}
for tick in (40, 71, 100, 125):
    J = json.load(open('%s/rough.pose.on.%d.json' % (keep, tick))); Bf = json.load(open('%s/rough.before.on.%d.json' % (keep, tick)))
    m = max((m for m in J['meshes'] if m.get('part')), key=lambda m: len(m['world'])); Wd = dec(m['world'], np.float32).reshape(-1, 3).astype(float)
    M = np.array(m['matrixWorld'], float).reshape(4, 4).T; wts = {n: m['weights'][i] for n, i in m['names'].items()}
    mine = (np.c_[shaped(wts), np.ones(len(P0))] @ M.T)[:, :3]; I2 = dec(m['index'], np.uint32).reshape(-1, 3)
    px = eyeof(np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']); S = px(Wd); sign = signof(S, np.array([J['W'] / 2, J['H'] / 2 + 40]))
    teeth = [(px(dec(q['world'], np.float32).reshape(-1, 3).astype(float)), dec(q['index'], np.uint32).reshape(-1, 3).astype(int)) for q in J['meshes'] if q['name'] in ('teeth_upper', 'teeth_lower')]
    rows = [(p['x'], p['y']) for p in Bf['at'] if p['mm'] < 50]
    print('far tick %d: my laying beside the record\'s posed points: at most %.4f mm apart over %d points; the triangles\' lists the same: %s; the row\'s own class px %d' % (tick, np.abs(mine - Wd).max() * 1000, len(Wd), bool(len(I2) == len(T) and (I2 == T).all()), len(rows)))
    FAR[tick] = dict(px=px, W=Wd, M=M[:3, :3], sign=sign, teeth=teeth, rows=rows)
def farclass(F, Wd, box):
    S = F['px'](Wd); o = nearest(S, T, kind, box, F['sign']); zp, tp = o.get(0, (None, None)); zs = o[2][0] if 2 in o else np.full_like(zp, 1e9); zt = np.full_like(zs, 1e9)
    for St, It in F['teeth']:
        ot = nearest(St, It, np.zeros(len(It), int), box, F['sign'])[0][0]; zt = np.minimum(zt, ot)
    if zp is None: return set()
    hit = (zs < 1e9) & (zp < zt) & (zp < zs) & ((zs - zp) * 1000 < 50); ys, xs = np.nonzero(hit); return set(zip((xs + box[0]).tolist(), (ys + box[1]).tolist()))
def farbox(F, p):
    c = F['px'](F['W'][p:p + 1])[0]; xs = [x for x, _ in F['rows']] + [int(c[0])]; ys = [y for _, y in F['rows']] + [int(c[1])]; k = 15 if F['rows'] else 20
    return (min(xs) - k, min(ys) - k, max(xs) + k, max(ys) + k)
NEAR = []
for rp in nears:
    R = json.load(open(rp)); Wm = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; pw, ph = R['px']
    px = eyeof(np.array(R['camera']['placeM'], float), np.array(R['camera']['aimM'], float), R['camera']['fovDeg'], pw, ph)
    Wd = (np.c_[shaped(R['face']['shapes']), np.ones(len(P0))] @ Wm.T)[:, :3]
    NEAR.append(dict(name='%s at %s' % (R['face'].get('name'), R['camera']['fovDeg']), px=px, W=Wd, M=Wm[:3, :3], sign=signof(px(Wd), px(Wd[6714:6715])[0, :2])))
allk = np.zeros(len(T), int); G = 4
def neartaken(N, Wd, p, box, base):
    o = nearest(N['px'](Wd), T, allk, box, N['sign'], G)[0][1]; own = (T == p).any(1); m = (o >= 0) & own[np.clip(o, 0, None)] & base
    return int(m.sum()), m.reshape(m.shape[0] // G, G, m.shape[1] // G, G).any(axis=(1, 3))
def nearbase(N, p):
    c = N['px'](N['W'][p:p + 1])[0]; box = (int(c[0]) - 20, int(c[1]) - 20, int(c[0]) + 20, int(c[1]) + 20); o = nearest(N['px'](N['W']), T, allk, box, N['sign'], G)[0][1]
    return box, (o >= 0) & (kind[np.clip(o, 0, None)] == 2)
dirs = [('to his left', [1, 0, 0]), ('to his right', [-1, 0, 0]), ('up', [0, 1, 0]), ('down', [0, -1, 0]), ('to the front', [0, 0, 1]), ('back', [0, 0, -1]), ('the part\'s line', line)]
stands = []
for p in points:
    sk = P0[part == 0]; print('== point %d (part %d) at rest %.2f %.2f %.2f mm; the nearest skin point at rest %.3f mm off; its triangles %s' % (p, part[p], *(P0[p] * 1000), np.linalg.norm(sk - P0[p], axis=1).min() * 1000, ' '.join(str(t) for t in np.flatnonzero((T == p).any(1)))))
    fb = {t: farbox(FAR[t], p) for t in FAR}; f0 = {t: farclass(FAR[t], FAR[t]['W'], fb[t]) for t in FAR}; nb = [nearbase(N, p) for N in NEAR]
    print('   the base in the boxes: class px at ticks 40, 71, 100, 125: %s; of the row\'s own class px my rule finds %s' % (', '.join(str(len(f0[t])) for t in FAR), ', '.join('%d of %d' % (len(set(FAR[t]['rows']) & f0[t]), len(FAR[t]['rows'])) for t in (71, 100))))
    for dn, dv in dirs:
        dv = np.array(dv, float)
        for mm in (0.5, 1, 2, 3, 4):
            fc = {}
            for t, F in FAR.items():
                Wd = F['W'].copy(); Wd[p] += F['M'] @ (dv * mm / 1000); fc[t] = farclass(F, Wd, fb[t])
            nt = []; n16 = []
            for N, (box, base) in zip(NEAR, nb):
                Wd = N['W'].copy(); Wd[p] += N['M'] @ (dv * mm / 1000); ns_, tm = neartaken(N, Wd, p, box, base); nt.append(int(tm.sum())); n16.append(ns_)
                if p == 6714 and dn.startswith('the part') and mm == 4 and N is NEAR[0]: ys, xs = np.nonzero(tm); print('   CHECK, the closed part\'s own move at the first near eye: the px touched:', ' '.join('%d,%d' % (x + box[0], y + box[1]) for y, x in zip(ys, xs)))
            ok = len(fc[71]) < len(f0[71]) and len(fc[100]) < len(f0[100]) and not any(fc[t] - f0[t] for t in FAR) and max(nt) <= 1
            if ok: stands.append((p, dn, mm, len(fc[71]), len(fc[100]), nt))
            print('   %-16s %3.1f mm: class px at 40, 71, 100, 125: %2d %2d %2d %2d (new against the base %d %d %d %d); of the row\'s own class px left at 71 and 100: %d of %d, %d of %d; near eyes, px touched (sixteenths of a px taken from the skin): %s%s' % (dn, mm, *(len(fc[t]) for t in FAR), *(len(fc[t] - f0[t]) for t in FAR), len(set(FAR[71]['rows']) & fc[71]), len(FAR[71]['rows']), len(set(FAR[100]['rows']) & fc[100]), len(FAR[100]['rows']), ' '.join('%d (%d)' % (v, q) for v, q in zip(nt, n16)), '  <- stands' if ok else ''))
print('THE MOVES THAT STAND (%d): %s' % (len(stands), '; '.join('point %d %s %.1f mm (class %d and %d px left at ticks 71 and 100; near eyes %s)' % (p, dn, mm, a, c, ' '.join(map(str, nt))) for p, dn, mm, a, c, nt in stands) or 'none'))
print('the near eyes, in their order:', '; '.join(N['name'] for N in NEAR))
