"""SCRATCH t2_ends.py (B5905 (6), a read, no bar): by files alone, how tall Donnie's upper row stands along the row at his laugh's peak, seen level from his face's front
(orthographic along the head file's z, the eye in front; the page's eye stands on his head's forward line at 26.3 degrees, so this is near the page's view and not it; said, not hidden).
Per column of 0.1 mm: OWN = the height the draw teeth_upper covers by itself (front faces alone); SEEN = the height at which teeth_upper is the nearest front face among the head
(skin and piece) and the two teeth draws. Then the page's rule of row (9) on both: the mean height of a tenth of the columns at each end over the middle tenth; and the middle third
against end bands of a sixth (row 5's bands). Picture's left = the head file's +x (his left) is NOT assumed: both ends are named by the head file's x sign.
  python3 -B t2_ends.py <glbio dir> <glb> <name=weight,...>"""
import sys, numpy as np
sys.path.insert(0, sys.argv[1]); import glbio
g, b = glbio.load(sys.argv[2]); wn = {k: float(v) for k, v in (a.split('=') for a in sys.argv[3].split(','))}
def posed(name):
    D = glbio.read_draw(g, b, name); A = D['attrs']; P = A['POSITION'].astype(float); Q = P + sum(wn.get(n, 0) * t.reshape(-1, 3) for n, t in zip(D['names'], D['targets']))
    return Q, np.asarray(D['idx']).reshape(-1, 3).astype(int), (np.round(A['_PART'][:, 0]).astype(int) if '_PART' in A else None), [n for n in D['names'] if wn.get(n, 0)]
PX = 0.0001; X0, X1, Y0, Y1 = -0.045, 0.045, -0.125, -0.060; W, H = int(round((X1 - X0) / PX)), int(round((Y1 - Y0) / PX))
def raster(layers):
    zb = np.full((H, W), -np.inf); kd = np.zeros((H, W), int)
    for kind, Q, I in layers:
        A, B, C = Q[I[:, 0]], Q[I[:, 1]], Q[I[:, 2]]; area = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
        lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C); ok = np.nonzero((area > 1e-14) & (hi[:, 0] > X0) & (lo[:, 0] < X1) & (hi[:, 1] > Y0) & (lo[:, 1] < Y1))[0]
        for k in ok:
            i0, i1 = max(0, int((lo[k, 0] - X0) / PX)), min(W - 1, int((hi[k, 0] - X0) / PX)); j0, j1 = max(0, int((lo[k, 1] - Y0) / PX)), min(H - 1, int((hi[k, 1] - Y0) / PX))
            if i1 < i0 or j1 < j0: continue
            X, Y = np.meshgrid(X0 + (np.arange(i0, i1 + 1) + .5) * PX, Y0 + (np.arange(j0, j1 + 1) + .5) * PX); a, b_, c = A[k], B[k], C[k]
            w0 = ((b_[0] - X) * (c[1] - Y) - (b_[1] - Y) * (c[0] - X)) / area[k]; w1 = ((c[0] - X) * (a[1] - Y) - (c[1] - Y) * (a[0] - X)) / area[k]; w2 = 1 - w0 - w1; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0)
            if not ins.any(): continue
            z = w0 * a[2] + w1 * b_[2] + w2 * c[2]; sl = (slice(j0, j1 + 1), slice(i0, i1 + 1)); better = ins & (z > zb[sl]); zb[sl] = np.where(better, z, zb[sl]); kd[sl] = np.where(better, kind[k] if hasattr(kind, '__len__') else kind, kd[sl])
    return kd
Qh, Ih, part, used = posed('head'); pt = part[Ih]; hk = np.where((pt == 0).all(1), 10, pt.max(1))  # 10 skin, else the piece's part number
Qu, Iu, _, usedu = posed('teeth_upper'); Ql, Il, _, usedl = posed('teeth_lower')
print('file %s; shapes set on the head %d (%s); on teeth_upper %s; on teeth_lower %s' % (sys.argv[2].split('/')[-1], len(used), ', '.join(used), ', '.join(usedu) or 'none', ', '.join(usedl) or 'none'))
own = raster([(1, Qu, Iu)]) == 1; seen_k = raster([(hk, Qh, Ih), (1, Qu, Iu), (2, Ql, Il)]); seen = seen_k == 1
NAMES = {0: 'nothing', 1: 'upper teeth', 2: 'lower teeth', 3: 'tongue', 4: 'gums', 5: 'hollow', 10: 'skin'}
def rule(M, lab):
    tall = M.sum(0) * PX * 1000; cols = np.nonzero(tall > 0)[0]
    if not len(cols): print('%s: no column' % lab); return
    c0, c1 = cols[0], cols[-1]; t = tall[c0:c1 + 1]; n = len(t); tk = max(1, round(n / 10)); ta = (n - tk) // 2; six = n // 6; third = n // 3
    xs = lambda c: (X0 + (c + .5) * PX) * 1000
    print('%s: the row on x %+.1f to %+.1f mm (%d columns of 0.1 mm); tenths (mm): at -x %.2f, middle %.2f, at +x %.2f: %.3f and %.3f of the middle; end bands of a sixth against the middle third: %.2f, %.2f, %.2f: %.3f and %.3f; the outermost 8 in 100: %.2f and %.2f: %.3f and %.3f of the middle third' % (
        lab, xs(c0), xs(c1), n, t[:tk].mean(), t[ta:ta + tk].mean(), t[-tk:].mean(), t[:tk].mean() / t[ta:ta + tk].mean(), t[-tk:].mean() / t[ta:ta + tk].mean(),
        t[:six].mean(), t[third:n - third].mean(), t[-six:].mean(), t[:six].mean() / t[third:n - third].mean(), t[-six:].mean() / t[third:n - third].mean(),
        t[:round(n * .08)].mean(), t[-round(n * .08):].mean(), t[:round(n * .08)].mean() / t[third:n - third].mean(), t[-round(n * .08):].mean() / t[third:n - third].mean()))
    print('   every 20th of the row (x mm: height mm): ' + ' '.join('%+.1f: %.1f' % (xs(c0 + int(k * (n - 1) / 20)), t[int(k * (n - 1) / 20)]) for k in range(21)))
    return c0, c1
rule(own, 'OWN (teeth_upper alone)'); c0, c1 = rule(seen, 'SEEN (with the head and the lower teeth before it)')
# what stands right above the row's top seen px and right under its lowest, per column
above, under = {}, {}
for c in range(c0, c1 + 1):
    ys = np.nonzero(seen[:, c])[0]
    if not len(ys): continue
    a = NAMES[int(seen_k[min(H - 1, ys.max() + 1), c])]; u = NAMES[int(seen_k[max(0, ys.min() - 1), c])]; above[a] = above.get(a, 0) + 1; under[u] = under.get(u, 0) + 1
print('SEEN: right above the row\'s top px, columns: %s; right under its lowest px: %s' % (', '.join('%s %d' % kv for kv in sorted(above.items(), key=lambda kv: -kv[1])), ', '.join('%s %d' % kv for kv in sorted(under.items(), key=lambda kv: -kv[1]))))
hid = own & ~seen; print('OWN px not SEEN: %d of %d (%.1f in 100); what stands before them: %s' % (int(hid.sum()), int(own.sum()), 100 * hid.sum() / own.sum(), ', '.join('%s %d' % (NAMES[int(k)], int((seen_k[hid] == k).sum())) for k in np.unique(seen_k[hid]))))
n = c1 - c0 + 1; tk = max(1, round(n / 10))
for lab, sl in (('the tenth at -x', slice(c0, c0 + tk)), ('the middle tenth', slice(c0 + (n - tk) // 2, c0 + (n - tk) // 2 + tk)), ('the tenth at +x', slice(c1 + 1 - tk, c1 + 1))):
    o, s = own[:, sl].sum(0) * PX * 1000, seen[:, sl].sum(0) * PX * 1000; print('   %s: OWN mean %.2f mm, SEEN mean %.2f mm, hidden %.2f mm a column' % (lab, o.mean(), s.mean(), (o - s).mean()))
# row 1's place by files: the paint (COLOR_0) of teeth_upper's points that are SEEN, by how far under the row's top seen px of their column they stand
Du = glbio.read_draw(g, b, 'teeth_upper'); Cu = Du['attrs'].get('COLOR_0')
if Cu is not None:
    Cu = Cu.astype(float); Cu = Cu / (255.0 if Cu.max() > 1.5 else 1.0); lum = 0.2126 * Cu[:, 0] + 0.7152 * Cu[:, 1] + 0.0722 * Cu[:, 2]
    ci = ((Qu[:, 0] - X0) / PX).astype(int); ri = ((Qu[:, 1] - Y0) / PX).astype(int); ok = (ci >= 0) & (ci < W) & (ri >= 0) & (ri < H); top = np.full(W, -1)
    for c in range(W):
        ys = np.nonzero(seen[:, c])[0]
        if len(ys): top[c] = ys.max()
    vis = ok.copy(); vis[ok] = seen[ri[ok], ci[ok]] & (Qu[ok, 2] > 0); d = np.where(vis, (top[np.clip(ci, 0, W - 1)] - ri) * PX * 1000, np.nan)
    print('paint of teeth_upper (COLOR_0 as stored, Lum of 1.0) at its SEEN points, by mm under the row\'s top seen px of the column:')
    for lo, hi in ((0, 0.5), (0.5, 1), (1, 2), (2, 3), (3, 5), (5, 8), (8, 12)):
        m = vis & (d >= lo) & (d < hi)
        if m.any(): print('   %.1f to %.1f mm: %d points, Lum median %.3f, least %.3f, most %.3f' % (lo, hi, int(m.sum()), np.median(lum[m]), lum[m].min(), lum[m].max()))
else: print('teeth_upper holds no COLOR_0; attrs: %s' % list(Du['attrs']))
