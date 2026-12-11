"""How wide the folds' light and shade is on a sleeve's body, in W, band by band, beside the fold tool's rule.
The body, W, luma and the inner region are the fold tool's own (fold_way_b.py's read(), its locals kept by one line put
in before its debug branch; nothing else in it is changed). A read: no bar is measured anew beyond the control line.
  band k: luma smoothed at W/a less luma smoothed at W/b (a > b), over luma smoothed at W/7, on the inner region.
  per band: the wave it keeps most (in W, by sums), its rms in %, the way of its bands off the arm's axis (by slopes,
  as the tool does), how one-wayed the slopes are (0 to 1), the share of its change along the arm.
  then, of the tool's own field: the middle distance from one sign change to the next, doubled (one whole wave), across
  the bands and along them, in W."""
import sys, numpy as np
from scipy import ndimage
src = open('/tmp/wp/band/fold_way_b.py').read()
mark = "    if dbg:\n"; assert src.count(mark) == 1
src = src.replace(mark, "    globals()['_L'] = dict(lum=lum, body=body, inner=inner, W=W, d=d, m=m, fold=fold)\n" + mark)
ns = {'__name__': 'tool'}; exec(compile(src, 'fold_way_b.py', 'exec'), ns)
R = (50 / 7.0) ** 0.25   # four bands of one ratio between the tool's own two smoothings (their sum IS the tool's field), one finer, one wider
KS = [round(50 * R, 2), 50, round(50 / R, 2), round(50 / R ** 2, 2), round(50 / R ** 3, 2), 7, round(7 / R, 2)]
def keep(L, a, b): return np.exp(-2 * np.pi ** 2 / (a * L) ** 2) - np.exp(-2 * np.pi ** 2 / (b * L) ** 2)   # L in W
def way_of(f, inner, d):
    gy, gx = np.gradient(f); gx, gy = gx[inner], gy[inner]
    jxx, jxy, jyy = (gx * gx).sum(), (gx * gy).sum(), (gy * gy).sum(); th = 0.5 * np.arctan2(2 * jxy, jxx - jyy)
    band = np.array([-np.sin(th), np.cos(th)]); way = np.degrees(np.arccos(min(1.0, abs(band @ d))))
    globals()['_J'] = float(jxx + jyy)
    return way, float(np.hypot(jxx - jyy, 2 * jxy) / (jxx + jyy)), float(((gx * d[0] + gy * d[1]) ** 2).sum() / (jxx + jyy)), np.array([np.cos(th), np.sin(th)]), band
def wave(f, inner, e):
    """one whole wave along the unit way e: 2 over the share of 1 px steps along e where the field changes sign"""
    yy, xx = np.mgrid[0:f.shape[0], 0:f.shape[1]].astype(float)
    f2 = ndimage.map_coordinates(f, [yy + e[1], xx + e[0]], order=1, mode='nearest')
    in2 = ndimage.map_coordinates(inner.astype(float), [yy + e[1], xx + e[0]], order=0, mode='constant') > 0.5
    ok = inner & in2; ch = (np.sign(f[ok]) != np.sign(f2[ok])).mean()
    return 2.0 / max(ch, 1e-9)
Ls = np.linspace(0.02, 3.0, 3000)
for arg in [a for a in sys.argv[1:] if '|' in a]:
    r = ns['read'](arg); L = ns['_L']; lum, body, inner, W, d, m, fold = L['lum'], L['body'], L['inner'], L['W'], L['d'], L['m'], L['fold']
    print('%s: W %.0f px | control, the tool itself: %.1f deg, %.1f %% rms, share along %.2f | how one-wayed its slopes are (the tool sums it, its line does not print it): %.2f' % (r['name'], W, r['way'], r['rms'], r['along'], r['coh']))
    way_of(fold, inner, d); JT = _J
    sm = lambda sig: ndimage.gaussian_filter(lum * m, sig) / np.maximum(ndimage.gaussian_filter(m, sig), 1e-6)
    S = {k: sm(W / k) for k in KS}; wide = S[7]
    chk = float(np.abs((S[50] - S[7]) / np.maximum(wide, 1e-6) - fold)[inner].max())
    tot = 0.0; rows = []
    for a, b in zip(KS[:-1], KS[1:]):
        f = (S[a] - S[b]) / np.maximum(wide, 1e-6); way, coh, along, e, bd = way_of(f, inner, d)
        rms = 100 * float(np.sqrt((f[inner] ** 2).mean())); pk = Ls[np.argmax(keep(Ls, a, b))]
        rows.append((a, b, pk, rms, way, coh, along, _J / JT)); tot += rms ** 2
    for a, b, pk, rms, way, coh, along, js in rows:
        print('   W/%-5.1f less W/%-5.1f keeps most at %.2f W | %4.1f %% rms (%.2f of the bands\' squares) | bands %4.1f deg off the axis, one-wayed %.2f, share along %.2f | its slopes\' squares %.2f of the tool\'s field\'s%s' % (a, b, pk, rms, rms ** 2 / tot, way, coh, along, js, '   [outside the tool\'s rule]' if (b < 7 or a > 50) else ''))
    print('   (the four bands inside the rule, summed, less the tool\'s own field: %.6f at the most)' % chk)
    way, coh, along, e, bd = way_of(fold, inner, d)
    la, lb = wave(fold, inner, e), wave(fold, inner, bd)
    print('   the tool\'s own field: one whole wave across its bands %.0f px = %.2f W; along its bands %.0f px = %.2f W; across the arm %.2f W; along the arm %.2f W'
          % (la, la / W, lb, lb / W, wave(fold, inner, np.array([-d[1], d[0]])) / W, wave(fold, inner, d) / W))
