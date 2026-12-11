# known.py "AS_IT_STANDS.png|name|x,y;...|W": B6110 (3), the known answer, on paper, outside the standing tree. From ONE kept as-it-stands still, copies in
# which the hem is changed by amounts set here and known, each read by the tool as it stands, by the kept lay and by the one rule (lay_parts.py's copy of
# the tool's lay; neither tool's file is touched), printed beside the amount put in. Two kinds of amount, alone and together:
#   v, levels of 255: every px on the cuff's side of the hem's edge, from the standing zero between the lines to 30 px in, is changed by v (the three
#      channels alike, so the luma moves by v); a part of a level is put in by rounding each px up or down by lot (seed 1987 + the copy's number).
#      The known answer for the hem's last 3 px: v steps.
#   d, px: the whole still is moved by d along the mean of the hem line's normals (plus = outward, away from the cuff): by a cubic spline and the same
#      rounding by lot for a part of a px, by whole px with no px changed for the two whole moves. The known answer for the hem's last 3 px: 0.0 steps.
# The control of each copy: the as-it-stands lay moved, column by column, by the amount put in, read on the copy; it must give the known answer.
# With ONLY=<number> the one copy is written and left for the tools' own files (known_tools.sh reads it and removes it); added after the first print.
# Copies are written to /tmp/wp/thr2/known/, removed as each is read, never pushed.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
src = open('/tmp/wp/thr2/lay_parts.py').read(); exec(src[:src.index('for a in sys.argv[1:]:')])
fa, name, pts, W = sys.argv[1].split('|'); W = float(W); A = lay(fa, pts, W); IA = np.asarray(Image.open(fa).convert('RGB')).astype(float)
P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')]); seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n; nx, ny = -ty, tx
mx, my = nx.mean(), ny.mean(); q = np.hypot(mx, my); mx, my = mx / q, my / q
x0, x1, y0, y1 = int(x.min()) - 60, int(x.max()) + 61, int(y.min()) - 60, int(y.max()) + 61; YY, XX = np.mgrid[y0:y1, x0:x1]
_, ii = cKDTree(np.c_[x, y]).query(np.c_[XX.ravel(), YY.ravel()]); ii = ii.reshape(XX.shape)
tt = (XX - x[ii]) * nx[ii] + (YY - y[ii]) * ny[ii]; al = (XX - x[ii]) * tx[ii] + (YY - y[ii]) * ty[ii]; tau = tt - (A['slides'][ii] + A['zs'])
MASK = np.zeros(IA.shape[:2], bool); MASK[y0:y1, x0:x1] = (np.abs(al) <= 0.75) & (tau < 0) & (tau >= -30)
_, am, ac, ar, _ = read(A, A['slides'] + A['zg']); _, ams, _, _, _ = read(A, A['slides'] + A['zs'])
print('%s: %d columns; the mean normal (%+.3f, %+.3f); as it stands by the tool %.1f steps (rim %.1f), by the one rule %.1f; the standing zero on the grid %+.2f px, between the lines %+.3f; px changed by v: %d'
      % (name, len(x), mx, my, am, ar, ams, A['zg'], A['zs'], int(MASK.sum())))
COPIES = [('value', 0, None, v) for v in (-0.5, -0.8, -1.2, -2.0, -3.0, +0.8, +2.0)] + [('move', d, None, 0) for d in (-0.60, -0.30, -0.10, -0.03, +0.03, +0.10, +0.30, +0.60)] \
    + [('whole px', 0, (0, 1), 0), ('whole px', 0, (0, -1), 0)] + [('both', d, None, v) for d in (-0.03, +0.03) for v in (-0.5, -2.0)] + [('there and back', 0.30, 'back', 0)]
print('kind | d put in, px | mean move along the normals, px | v put in, levels | KNOWN ANSWER, steps | control | by the tool as it stands | kept lay | one rule | the zero on the grid, px | between the lines, px | slides mean, px | left over by the tool, px | rim by the tool | px that differ in the cuff\'s box')
ONLY = os.environ.get('ONLY')
for ci, (kind, d, whole, v) in enumerate(COPIES):
    if ONLY is not None and int(ONLY) != ci: continue
    F = IA.copy(); rng = np.random.default_rng(1987 + ci)
    if v: F[MASK] += v
    if whole == 'back':
        for dd in (d, -d): F = np.stack([ndi.shift(F[..., c], (dd * my, dd * mx), order=3, mode='nearest') for c in range(3)], 2)
        mcol = np.zeros(len(x)); exact = False
    elif whole:
        F = np.roll(F, (whole[1], whole[0]), axis=(0, 1)); mcol = whole[0] * nx + whole[1] * ny; exact = True
    elif d:
        F = np.stack([ndi.shift(F[..., c], (d * my, d * mx), order=3, mode='nearest') for c in range(3)], 2); mcol = d * (mx * nx + my * ny); exact = False
    else: mcol = np.zeros(len(x)); exact = False
    M = F if exact else np.floor(F + rng.random(F.shape[:2])[..., None]); M = np.clip(M, 0, 255).astype(np.uint8)
    fm = '/tmp/wp/thr2/known/c%d.png' % ci; Image.fromarray(M).save(fm)
    if ONLY is not None: print('KEPT %s | %s | d %+.2f | v %+.1f' % (fm, kind, d if whole is None else 0, v)); continue   # the copy is left for the tools' own files; known_tools.sh removes it
    K = lay(fm, pts, W); os.remove(fm)
    nd = int((np.abs(M.astype(int) - IA.astype(int)).max(2)[y0:y1, x0:x1] > 0).sum())
    _, vc, _, _, _ = read(K, A['slides'] + A['zg'] + mcol); _, vt, _, rt, _ = read(K, K['slides'] + K['zg']); _, vk, _, _, _ = read(K, A['slides'] + A['zg']); _, vs, _, _, _ = read(K, K['slides'] + K['zs'])
    dsl = (K['slides'] - A['slides']).mean(); dzg = K['zg'] - A['zg']
    print('%s | %+.2f | %+.3f | %+.1f | %+.1f | %+.2f | %+.2f | %+.2f | %+.2f | %+.2f | %+.3f | %+.3f | %+.3f | %+.2f | %d'
          % (kind, d if whole is None else 0, mcol.mean(), v, v, vc - am, vt - am, vk - am, vs - ams, dzg, K['zs'] - A['zs'], dsl, dsl + dzg - mcol.mean(), rt - ar, nd))
