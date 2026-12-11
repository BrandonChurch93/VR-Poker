"""fold_way_m.py = fold_way_b.py word for word, with two things added: the body may be given as mask:FILE.npy (a whole-picture
  mask) in place of the hem's line or an outline; and --span prints how far the body runs along the axis from the hem, over W.
  The way of the folds on a sleeve's body in a picture, by the second reader's rule on sheet m424 (rule (g)):
  on the body 0.15 W in from its outline, the folds' light and shade = luma smoothed at W/50 less luma smoothed at W/7,
  over the latter; its rms in %; the main way of its bands, in degrees off the arm's axis (from the sums of its slopes);
  the share of its change that lies along the arm (1 = all folds across the arm, 0 = all along it).
  Mine, beside the reader's: 'narrow share' = the rms of (luma at W/50 less luma at W/20) over the rms of the whole.
  python3 fold_way.py "FILE|name|x0,y0,x1,y1|ax,ay,bx,by|hx0,hy0,hx1,hy1[|debug.png[|W]]" ...
  box: the cut read; a to b: the arm's axis, from the hem up the arm (picture's px); h: the hem's line (the body is
  the cloth on b's side of it). The cloth is the joined piece of denim-coloured px that holds the middle of a to b.
  In place of the hem's line: poly:x,y;x,y;... = the body's outline given by hand (where the cloth's colour is weak).
  W: the middle value of the cloth's reach across the axis. Smoothing: Gaussian, counted on the cloth's px only."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage
def read(arg):
    f, name, box, ax, hem = arg.split('|')[:5]; dbg = (arg.split('|') + ['', ''])[5]; Wgiven = (arg.split('|') + ['', '', ''])[6]
    x0, y0, x1, y1 = [int(v) for v in box.split(',')]; A = np.array([float(v) for v in ax.split(',')])
    p = np.asarray(Image.open(f).convert('RGB')).astype(float)[y0:y1, x0:x1]; r, g, b = p[..., 0], p[..., 1], p[..., 2]
    lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
    a = A[:2] - (x0, y0); bb = A[2:] - (x0, y0); d = (bb - a) / np.linalg.norm(bb - a); n = np.array([-d[1], d[0]])
    yy, xx = np.mgrid[0:p.shape[0], 0:p.shape[1]]
    sh = None
    if hem.startswith('mask:'):   # fold_way_m.py: the body given as a whole-picture mask (.npy of bools) in place of an outline
        body = np.load(hem[5:])[y0:y1, x0:x1].astype(bool)
    elif hem.startswith('poly:'):
        from PIL import ImageDraw
        pts = [(float(q.split(',')[0]) - x0, float(q.split(',')[1]) - y0) for q in hem[5:].split(';')]
        im = Image.new('L', (p.shape[1], p.shape[0]), 0); ImageDraw.Draw(im).polygon(pts, fill=1); body = np.asarray(im).astype(bool)
    else:
        Hm = np.array([float(v) for v in hem.split(',')])
        den = (b - r > 2 + 0.06 * (r + g + b) / 3) & (b >= g - 4)
        den = ndimage.binary_opening(den, iterations=2); den = ndimage.binary_closing(den, iterations=3); den = ndimage.binary_fill_holes(den)
        h0 = Hm[:2] - (x0, y0); hd = (Hm[2:] - Hm[:2]) / np.linalg.norm(Hm[2:] - Hm[:2]); hn = np.array([-hd[1], hd[0]])
        if hn @ d < 0: hn = -hn
        sh = float(((h0[0] - a[0]) * hd[1] - (h0[1] - a[1]) * hd[0]) / (d[0] * hd[1] - d[1] * hd[0]))   # where the hem's line crosses the axis, px from a
        side = (xx - h0[0]) * hn[0] + (yy - h0[1]) * hn[1]
        body = den & (side > 0)
        lab, k = ndimage.label(body); mid = (a + bb) / 2; seed = lab[int(mid[1]), int(mid[0])]
        if seed == 0: raise SystemExit(name + ': the middle of the axis is not on denim')
        body = lab == seed
    s = (xx - a[0]) * d[0] + (yy - a[1]) * d[1]; t = (xx - a[0]) * n[0] + (yy - a[1]) * n[1]
    reach = [np.ptp(t[body & (np.abs(s - v) < 1.0)]) for v in np.arange(s[body].min() + 5, s[body].max() - 5, 4.0) if (body & (np.abs(s - v) < 1.0)).sum() > 3]
    W = float(Wgiven) if Wgiven else float(np.median(reach))
    if sh is None: sh = 0.0   # a mask or an outline: counted from a
    span = (float(s[body].max()) - sh) / W; span90 = (float(np.percentile(s[body], 99)) - sh) / W; npx = int(body.sum())
    m = body.astype(float)
    sm = lambda sig: ndimage.gaussian_filter(lum * m, sig) / np.maximum(ndimage.gaussian_filter(m, sig), 1e-6)
    wide = sm(W / 7); fold = (sm(W / 50) - wide) / np.maximum(wide, 1e-6)
    inner = ndimage.distance_transform_edt(body) >= 0.15 * W
    fine = (sm(W / 50) - sm(W / 20)) / np.maximum(wide, 1e-6)   # the part of the folds' light and shade narrower than W/20
    narrow = float(np.sqrt((fine[inner] ** 2).mean()) / np.sqrt((fold[inner] ** 2).mean()))
    # THE SECOND COLUMN (ruling B5259 (2a)): the band that runs along the arm taken out of the tool's own read. At each
    # place across the arm (t, counted from the body's middle there, over its half reach there: -1 to 1) the mean of the
    # folds' light and shade along the arm is taken off; what is left is read the same way.
    si = np.round(s).astype(int); smin = si[body].min(); k = si - smin; nb = k[body].max() + 1
    tlo = np.full(nb, np.inf); thi = np.full(nb, -np.inf); np.minimum.at(tlo, k[body], t[body]); np.maximum.at(thi, k[body], t[body])
    kk = np.clip(k, 0, nb - 1); mid_t = (tlo[kk] + thi[kk]) / 2; half_t = np.maximum((thi[kk] - tlo[kk]) / 2, 1.0); tn = np.clip((t - mid_t) / half_t, -1, 1)
    edges = np.linspace(-1, 1, 49); cen = (edges[:-1] + edges[1:]) / 2; bi = np.clip(np.digitize(tn[inner], edges) - 1, 0, 47)
    cnt = np.bincount(bi, minlength=48); sums = np.bincount(bi, weights=fold[inner], minlength=48); okb = cnt > 20
    prof = np.interp(tn, cen[okb], (sums[okb] / cnt[okb]))
    fold2 = fold - prof
    g2y, g2x = np.gradient(fold2); g2x, g2y = g2x[inner], g2y[inner]
    kxx, kxy, kyy = (g2x * g2x).sum(), (g2x * g2y).sum(), (g2y * g2y).sum(); th2 = 0.5 * np.arctan2(2 * kxy, kxx - kyy)
    band2 = np.array([-np.sin(th2), np.cos(th2)]); way2 = np.degrees(np.arccos(min(1.0, abs(band2 @ d))))
    along2 = ((g2x * d[0] + g2y * d[1]) ** 2).sum() / (kxx + kyy); rms2 = 100 * float(np.sqrt((fold2[inner] ** 2).mean())); rmsband = 100 * float(np.sqrt((prof[inner] ** 2).mean()))
    gy, gx = np.gradient(fold); gx, gy = gx[inner], gy[inner]
    jxx, jxy, jyy = (gx * gx).sum(), (gx * gy).sum(), (gy * gy).sum()
    th = 0.5 * np.arctan2(2 * jxy, jxx - jyy)            # the way of the strongest slope
    band = np.array([-np.sin(th), np.cos(th)])           # the bands run across it
    way = np.degrees(np.arccos(min(1.0, abs(band @ d))))
    along = ((gx * d[0] + gy * d[1]) ** 2).sum() / (jxx + jyy)
    coh = np.hypot(jxx - jyy, 2 * jxy) / (jxx + jyy)
    if dbg:
        o = p.copy(); edge = body & ~ndimage.binary_erosion(body); o[edge] = (255, 255, 0); o[inner & ~ndimage.binary_erosion(inner)] = (255, 0, 255)
        v = np.clip(128 + fold * 600, 0, 255); o2 = np.dstack([v, v, v]); o2[~inner] = p[~inner] * 0.4
        Image.fromarray(np.hstack([o, o2]).astype(np.uint8)).save(dbg)
    cut = p.copy(); cut[~ndimage.binary_erosion(body, iterations=5)] = 0
    v = np.clip(128 + fold * 600, 0, 255); fmap = np.dstack([v, v, v]); fmap[~inner] = 0
    return dict(cut=cut.astype(np.uint8), fmap=fmap.astype(np.uint8), d=d, span=span, span99=span90, npx=npx,
                way2=way2, along2=float(along2), rms2=rms2, rmsband=rmsband, prof=[round(float(x), 4) for x in (sums[okb] / cnt[okb])],
                name=name, W=W, n=int(inner.sum()), way=way, rms=100 * float(np.sqrt((fold[inner] ** 2).mean())), along=float(along), coh=float(coh), narrow=narrow)
if __name__ == '__main__':
    for arg in [a for a in sys.argv[1:] if '|' in a]:
        r = read(arg)
        if '--span' in sys.argv: print('   %s: the body runs %.2f W along the axis from the hem (99 in 100 of its px within %.2f W); %d px, %d of them read (0.15 W in from its outline)' % (r['name'], r['span'], r['span99'], r['npx'], r['n']))
        print('%s: W %.0f px | as the bars read it: %.1f deg, %.1f %% rms, share along %.2f, narrow %.2f | the band along the arm alone: %.1f %% rms | with it taken off: %.1f deg, %.1f %% rms, share along %.2f' % (r['name'], r['W'], r['way'], r['rms'], r['along'], r['narrow'], r['rmsband'], r['way2'], r['rms2'], r['along2']))
        if '--prof' in sys.argv: print('   the band across the arm, 48 places, %:', ' '.join('%.1f' % (100 * x) for x in r['prof']))
