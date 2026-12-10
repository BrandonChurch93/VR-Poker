"""SCRATCH t2_slit.py (B5905 (6), a read, no bar): where the px that clause (c), the slit, takes at one tick of Donnie's far frame lie, and what stands in and around them.
  python3 t2_slit.py <dir of the kept reads> <tier> <way> <tick> [<glbio dir> <the file read (glb)> <an older file (glb)> <the head's own file (glb)>]
With the four more: the pose the page holds at that tick (a rigid fit on the points no shape moves, then the shapes' weights by least squares), and for the skin above and below each column
of the slit its place in head-file mm, whether the fit moved it at rest against the head's own file, and whether its jawOpen step differs from the older file's.
Reads what tests/world.donnie.fardots.test.ts already holds at that tick (kept by the scratch read variant): pose.<tier>.<way>.<tick>.json (the head as the page poses it, the eye),
slit.<tier>.<way>.<tick>.<piece>.json (the px of each piece clause (c) took) and read.<tier>.<way>.<tick>.json. Each px is read at its middle, as pipeline/mouth/piece_before_skin.py reads it:
the nearest triangle that faces the eye, of the skin (head triangles of skin points alone), of the piece (head triangles with no skin point) and of the teeth draws.
Per column of the slit: how many px stand between the skin above and the skin below (the lips' gap as the eye has it), and that in mm at the skin's depth there. Judges no look."""
import sys, json, base64, glob, os, numpy as np
D, tier, way, tick = sys.argv[1:5]
J = json.load(open(os.path.join(D, 'pose.%s.%s.%s.json' % (tier, way, tick)))); R = json.load(open(os.path.join(D, 'read.%s.%s.%s.json' % (tier, way, tick))))
eye, aim, fov, W, H = np.array(J['eye'], float), np.array(J['aim'], float), J['fov'], J['W'], J['H']
f = aim - eye; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f); t = np.tan(np.radians(fov) / 2)
dec = lambda b, ty: np.frombuffer(base64.b64decode(b), ty)
pieces = {os.path.basename(p).split('.')[-2]: json.load(open(p)) for p in sorted(glob.glob(os.path.join(D, 'slit.%s.%s.%s.*.json' % (tier, way, tick))))}
print('%s, tick %s, samples %s: clause (c) took %s px in %d pieces; clause (b) %s; by teeth colours %s; dots left %d; the opening %d px' % (tier, tick, way, R['bySlit'], len(pieces), R['byLine'], R['byTeeth'], len(R['dots']), R['opening']))
if not pieces: sys.exit(0)
allpx = np.array([[p['x'], p['y']] for v in pieces.values() for p in v], int)
x0, y0 = allpx.min(0) - 30; x1, y1 = allpx.max(0) + 30; w, h = x1 - x0 + 1, y1 - y0 + 1
INF = 1e9; zb = np.full((h, w), INF); kd = np.full((h, w), -1, int); tr = np.full((h, w), -1, int); nm = np.full((h, w), -1, int); names = []
heads = [m for m in J['meshes'] if m.get('part')]
def has_piece(m):
    p = dec(m['part'], np.float32).round().astype(int); I = dec(m['index'], np.uint32).reshape(-1, 3); return int((p[I] != 0).all(1).sum())
head = max(heads, key=has_piece); sign = None; parts_of = None
for mi, m in enumerate([head] + [m for m in J['meshes'] if m['name'] in ('teeth_upper', 'teeth_lower')]):
    names.append(m['name'])
    P = dec(m['world'], np.float32).reshape(-1, 3).astype(float); I = dec(m['index'], np.uint32).reshape(-1, 3).astype(int)
    d = P - eye; z = d @ f; q = np.stack([W / 2 + (d @ r) / z / t * (H / 2), H / 2 - (d @ u) / z / t * (H / 2)], 1)
    A, B, C = q[I[:, 0]], q[I[:, 1]], q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    if m is head:
        part = dec(m['part'], np.float32).round().astype(int); pt = part[I]; skin = (pt == 0).all(1); piece = (pt != 0).all(1); parts_of = pt
        near = skin & (np.abs(A - np.array([W / 2, H / 2 + 40])).max(1) < 60); sign = 1 if (area[near] > 0).sum() > (area[near] < 0).sum() else -1
        kind = np.where(skin, 2, np.where(piece, 0, -1))
    else: kind = np.full(len(I), 1)
    lo = np.floor(np.minimum(np.minimum(A, B), C)).astype(int); hi = np.ceil(np.maximum(np.maximum(A, B), C)).astype(int)
    ok = (area * sign > 1e-12) & (kind >= 0) & (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1)
    for k in np.nonzero(ok)[0]:
        ax0, ay0 = max(lo[k, 0], x0), max(lo[k, 1], y0); ax1, ay1 = min(hi[k, 0], x1), min(hi[k, 1], y1)
        if ax1 < ax0 or ay1 < ay0: continue
        X, Y = np.meshgrid(np.arange(ax0, ax1 + 1) + .5, np.arange(ay0, ay1 + 1) + .5); a, b, c = A[k], B[k], C[k]
        w0 = ((b[0] - X) * (c[1] - Y) - (b[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        zz = 1 / (w0 / z[I[k, 0]] + w1 / z[I[k, 1]] + w2 / z[I[k, 2]]); sl = (slice(ay0 - y0, ay1 - y0 + 1), slice(ax0 - x0, ax1 - x0 + 1)); better = ins & (zz < zb[sl])
        zb[sl] = np.where(better, zz, zb[sl]); kd[sl] = np.where(better, kind[k], kd[sl]); tr[sl] = np.where(better, k, tr[sl]); nm[sl] = np.where(better, mi, nm[sl])
PARTS = {0: 'skin', 1: 'upper teeth', 2: 'lower teeth', 3: 'tongue', 4: 'gums', 5: 'hollow'}
mouth = (W / 2, H / 2 + 40)
for pid, px in pieces.items():
    xs = [p['x'] for p in px]; ys = [p['y'] for p in px]; gaps = sorted(p['gap'] for p in px)
    print(' piece %s: %d px, x %d to %d, y %d to %d (the mouth\'s point at %d,%d: %+d to %+d px across from it, %+d to %+d px down); gap points of 64 a px: least %d, median %d, most %d' % (pid, len(px), min(xs), max(xs), min(ys), max(ys), mouth[0], mouth[1], min(xs) - mouth[0], max(xs) - mouth[0], min(ys) - mouth[1], max(ys) - mouth[1], gaps[0], gaps[len(gaps) // 2], gaps[-1]))
    what = {}
    for p in px:
        i, j = p['y'] - y0, p['x'] - x0; k = kd[i, j]
        lab = 'nothing that faces the eye' if k < 0 else 'skin' if k == 2 else ('the teeth draw ' + names[nm[i, j]]) if k == 1 else 'the piece, parts ' + '/'.join(PARTS.get(int(v), str(v)) for v in sorted(set(parts_of[tr[i, j]].tolist())))
        what[lab] = what.get(lab, 0) + 1
    print('   at the px\'s middle the nearest that faces the eye: ' + '; '.join('%s %d px' % kv for kv in sorted(what.items(), key=lambda kv: -kv[1])))
    cols = {}; edge = []
    for p in px: cols.setdefault(p['x'], []).append(p['y'])
    rows = []
    for x in sorted(cols):
        j = x - x0; ymid = cols[x][len(cols[x]) // 2]; i = ymid - y0; a = i
        while a > 0 and kd[a, j] != 2: a -= 1
        b = i
        while b < h - 1 and kd[b, j] != 2: b += 1
        if kd[a, j] != 2 or kd[b, j] != 2: rows.append((x, len(cols[x]), None, None, None)); continue
        gap = b - a - 1; zs = (zb[a, j] + zb[b, j]) / 2; mm = gap * zs * 2 * t / H * 1000
        rows.append((x, len(cols[x]), gap, mm, 1000 * (zb[b, j] - zb[a, j]))); edge.append((x, int(tr[a, j]), int(tr[b, j])))
    print('   by column (x: px of the slit in it | px between the skin above and the skin below | that in mm at the skin\'s depth | the lower skin farther than the upper by mm):')
    print('   ' + '; '.join('%d: %d | %s | %s | %s' % (x, n, g if g is not None else 'no skin found', ('%.2f' % mm) if mm is not None else '-', ('%+.2f' % dz) if dz is not None else '-') for x, n, g, mm, dz in rows))
    gs = [g for _, _, g, _, _ in rows if g is not None]; ms = [m_ for _, _, _, m_, _ in rows if m_ is not None]
    if gs: print('   the lips\' gap over the piece\'s %d columns: %d to %d px (median %d), %.2f to %.2f mm; 1 px is %.3f mm at that depth' % (len(gs), min(gs), max(gs), sorted(gs)[len(gs) // 2], min(ms), max(ms), ms[0] / gs[0] if gs[0] else float('nan')))

    if len(sys.argv) > 8:
        sys.path.insert(0, sys.argv[5]); import glbio
        def load(p):
            g, b = glbio.load(p); Dr = glbio.read_draw(g, b, 'head'); A_ = Dr['attrs']; return A_['POSITION'].astype(float), Dr['names'], [t_.reshape(-1, 3).astype(float) for t_ in Dr['targets']]
        Pb, Nb, Tb = load(sys.argv[6]); Po, No, To = load(sys.argv[7]); Pi, _, _ = load(sys.argv[8])
        Wd = dec(head['world'], np.float32).reshape(-1, 3).astype(float); Ih = dec(head['index'], np.uint32).reshape(-1, 3).astype(int)
        still = np.max([np.abs(T_).max(1) for T_ in Tb], 0) < 1e-9
        a0, b0 = Pb[still].mean(0), Wd[still].mean(0); Hm = (Pb[still] - a0).T @ (Wd[still] - b0); U, S, Vt = np.linalg.svd(Hm); dsg = np.sign(np.linalg.det(Vt.T @ U.T)); Rm = Vt.T @ np.diag([1, 1, dsg]) @ U.T
        sc = (S * [1, 1, dsg]).sum() / ((Pb[still] - a0) ** 2).sum(); loc = ((Wd - b0) @ Rm) / sc + a0
        print('   the pose: rigid fit on %d points that no shape moves, scale %.4f, largest miss on them %.3f mm' % (int(still.sum()), sc, np.abs(loc[still] - Pb[still]).max() * 1000))
        Am = np.stack([T_.reshape(-1) for T_ in Tb], 1); wts, *_ = np.linalg.lstsq(Am, (loc - Pb).reshape(-1), rcond=None); miss = np.abs((Am @ wts).reshape(-1, 3) + Pb - loc).max() * 1000
        print('   the shapes\' weights at this tick (over 0.01): ' + ', '.join('%s %.3f' % (n_, w_) for n_, w_ in sorted(zip(Nb, wts), key=lambda kv: -abs(kv[1])) if abs(w_) > 0.01) + '; largest miss of the fit %.3f mm' % miss)
        dj = np.abs(Tb[Nb.index('jawOpen')] - To[No.index('jawOpen')]).max(1) * 1000
        def nearest(q): return float(np.sqrt(((Pi - q) ** 2).sum(1)).min() * 1000)
        print('   the skin above and below each column, head-file mm (x, y, z of the triangle\'s middle at rest | at this pose | moved at rest against the head\'s own file by mm, the most of its 3 points | its jawOpen step against the older file, most of 3, mm):')
        for x, ta, tb_ in edge:
            for lab, k in (('above', ta), ('below', tb_)):
                ids = Ih[k]; c = Pb[ids].mean(0) * 1000; cp = loc[ids].mean(0) * 1000
                print('    %d %s: %+.1f, %+.1f, %+.1f | %+.1f, %+.1f, %+.1f | %.3f | %.3f' % (x, lab, c[0], c[1], c[2], cp[0], cp[1], cp[2], max(nearest(Pb[i_]) for i_ in ids), dj[ids].max()))
