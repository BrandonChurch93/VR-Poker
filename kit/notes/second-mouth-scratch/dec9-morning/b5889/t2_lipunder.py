# B5905 (6), a read by files, no bar: what the skin right above the upper teeth's top seen px is, column by column, in the page's laugh peak.
# Level view from the face's front along the head file's +z, 0.1 mm px, no light. For each column of the seen upper row: going up from the row's
# top px while the px is skin, the posed triangle's own face normal; the run counts while the normal's y is under -0.3 (the face looks down:
# the lip's under side, which a lamp above cannot reach). Printed: the run's height in mm by columns, and the normal's y of the first skin px.
# usage: python3 -B t2_lipunder.py <dir of glbio.py> <head.glb> <name=weight,...>
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
g, b = glbio.load(sys.argv[2]); wn = {k: float(v) for k, v in (a.split('=') for a in sys.argv[3].split(','))}
def posed(name):
    D = glbio.read_draw(g, b, name); A = D['attrs']; P = A['POSITION'].astype(float); Q = P + sum(wn.get(n, 0) * t.reshape(-1, 3) for n, t in zip(D['names'], D['targets']))
    return Q, np.asarray(D['idx']).reshape(-1, 3).astype(int), (np.round(A['_PART'][:, 0]).astype(int) if '_PART' in A else None)
PX = 0.0001; X0, X1, Y0, Y1 = -0.045, 0.045, -0.125, -0.060; W, H = int(round((X1 - X0) / PX)), int(round((Y1 - Y0) / PX))
zb = np.full((H, W), -np.inf); kd = np.zeros((H, W), int); tri = np.full((H, W), -1)
def raster(kind, Q, I, keep):
    A, B, C = Q[I[:, 0]], Q[I[:, 1]], Q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    for k in np.nonzero((area > 1e-14) & (hi[:, 0] > X0) & (lo[:, 0] < X1) & (hi[:, 1] > Y0) & (lo[:, 1] < Y1))[0]:
        i0, i1 = max(0, int((lo[k, 0] - X0) / PX)), min(W - 1, int((hi[k, 0] - X0) / PX)); j0, j1 = max(0, int((lo[k, 1] - Y0) / PX)), min(H - 1, int((hi[k, 1] - Y0) / PX))
        if i1 < i0 or j1 < j0: continue
        X, Y = np.meshgrid(X0 + (np.arange(i0, i1 + 1) + .5) * PX, Y0 + (np.arange(j0, j1 + 1) + .5) * PX); a, b_, c = A[k], B[k], C[k]
        w0 = ((b_[0] - X) * (c[1] - Y) - (b_[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
        if not ins.any(): continue
        z = w0 * a[2] + w1 * b_[2] + w2 * c[2]; sl = (slice(j0, j1 + 1), slice(i0, i1 + 1)); better = ins & (z > zb[sl]); zb[sl] = np.where(better, z, zb[sl])
        kd[sl] = np.where(better, kind[k] if hasattr(kind, '__len__') else kind, kd[sl])
        if keep: tri[sl] = np.where(better, k, tri[sl])
        else: tri[sl] = np.where(better, -1, tri[sl])
Qh, Ih, part = posed('head'); pt = part[Ih]; hk = np.where((pt == 0).all(1), 10, pt.max(1)); Qu, Iu, _ = posed('teeth_upper'); Ql, Il, _ = posed('teeth_lower')
raster(hk, Qh, Ih, True); raster(1, Qu, Iu, False); raster(2, Ql, Il, False)
N = np.cross(Qh[Ih[:, 1]] - Qh[Ih[:, 0]], Qh[Ih[:, 2]] - Qh[Ih[:, 0]]); N /= np.maximum(1e-30, np.linalg.norm(N, axis=1))[:, None]
seen = kd == 1; cols = np.nonzero(seen.any(0))[0]; c0, c1 = cols[0], cols[-1]; runs, firsts, lit3 = [], [], []
for c in range(c0, c1 + 1):
    ys = np.nonzero(seen[:, c])[0]
    if not len(ys): continue
    y = ys.max() + 1; n = 0; first = None
    while y < H and kd[y, c] == 10:
        ny = N[tri[y, c], 1]
        if first is None: first = ny
        if ny >= -0.3: break
        n += 1; y += 1
    runs.append(n * PX * 1000); firsts.append(first if first is not None else np.nan)
    # the first 3 mm of skin above the row's top: how much of it looks down
    seg = [N[tri[yy, c], 1] for yy in range(ys.max() + 1, min(H, ys.max() + 31)) if kd[yy, c] == 10]; lit3.append(np.mean(np.array(seg) < -0.3) if seg else np.nan)
r = np.array(runs); f = np.array(firsts); l3 = np.array(lit3); n = len(r); tk = max(1, round(n / 10)); ta = (n - tk) // 2
print('file %s; columns of the seen upper row %d (0.1 mm each), x %+.1f to %+.1f mm' % (sys.argv[2].split('/')[-1], n, (X0 + (c0 + .5) * PX) * 1000, (X0 + (c1 + .5) * PX) * 1000))
print('skin right above the row\'s top px that looks down (face normal y under -0.3), the run from the tooth top up: columns with a run %d of %d; mean %.2f mm, median %.2f mm, most %.2f mm; over 1 mm in %d columns, over 3 mm in %d' % ((r > 0).sum(), n, r.mean(), np.median(r), r.max(), (r > 1).sum(), (r > 3).sum()))
print('   by tenths of the row: at -x %.2f mm, middle %.2f mm, at +x %.2f mm; all runs together %.1f sq mm' % (r[:tk].mean(), r[ta:ta + tk].mean(), r[-tk:].mean(), r.sum() * PX * 1000))
print('   the first skin px above the tooth top, its face normal y: median %+.2f, least %+.2f, most %+.2f; under -0.3 in %d columns, under -0.7 in %d' % (np.nanmedian(f), np.nanmin(f), np.nanmax(f), (f < -0.3).sum(), (f < -0.7).sum()))
print('   of the first 3 mm of skin above the tooth top, the share that looks down: mean %.3f; by tenths: at -x %.3f, middle %.3f, at +x %.3f' % (np.nanmean(l3), np.nanmean(l3[:tk]), np.nanmean(l3[ta:ta + tk]), np.nanmean(l3[-tk:])))
