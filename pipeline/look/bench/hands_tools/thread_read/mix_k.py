# mix_k.py "AS_IT_STANDS.png|FED.png|name|x,y;...|W" ...: section 28's read, on paper, no draw. Mixed stills: the fed still with the as-it-stands px
# put back within K px of the hem's edge on the cuff's side (the edge as the standing lay has it: the recorded line + the column's slide + the zero
# on the grid; a px is given to the nearest of the line's 1 px columns and is left fed when it lies over 1 px beyond the line's ends), K = 0 (the
# fed still itself), 4, 6, 8, 10, 14, 20, each read by lay_parts.py's copy of the tool's lay: by the tool as it stands, the kept lay, the one rule.
# Mixed stills are written to /tmp/wp/thr2/mixk/, removed as soon as each is read, and never pushed. KS=24,28,... in the environment gives other K.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
src = open('/tmp/wp/thr2/lay_parts.py').read(); exec(src[:src.index('for a in sys.argv[1:]:')])
os.makedirs('/tmp/wp/thr2/mixk', exist_ok=True); KS = [int(v) for v in os.environ.get('KS', '0,4,6,8,10,14,20').split(',')]
for ci, a in enumerate(sys.argv[1:]):
    fa, ff, name, pts, W = a.split('|'); W = float(W); A = lay(fa, pts, W)
    P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n; nx, ny = -ty, tx
    IA = np.asarray(Image.open(fa).convert('RGB')); IF = np.asarray(Image.open(ff).convert('RGB'))
    x0, x1, y0, y1 = int(x.min()) - 60, int(x.max()) + 60, int(y.min()) - 60, int(y.max()) + 60
    yy, xx = np.mgrid[y0:y1, x0:x1]; pp = np.stack([xx.ravel(), yy.ravel()], 1).astype(float)
    _, i = cKDTree(np.stack([x, y], 1)).query(pp); dx, dy = pp[:, 0] - x[i], pp[:, 1] - y[i]
    along = dx * tx[i] + dy * ty[i]; t = dx * nx[i] + dy * ny[i] - (A['slides'][i] + A['zg']); ok = (np.abs(along) <= 1.0) if os.environ.get('ENDS', '') == '' else ~(((i == 0) | (i == len(x) - 1)) & (np.abs(along) > 1.0))
    dif = np.any(IA[yy.ravel(), xx.ravel()] != IF[yy.ravel(), xx.ravel()], axis=1)
    print('   px within 40 px of the edge on the cuff\'s side that differ and that the 1 px rule leaves fed: %d; of them at the line\'s two end columns: %d' % (int((dif & (np.abs(along) > 1.0) & (t >= -40) & (t <= 0)).sum()), int((dif & (np.abs(along) > 1.0) & (t >= -40) & (t <= 0) & ((i == 0) | (i == len(x) - 1))).sum())))
    a6, am, ac, ar, _ = read(A, A['slides'] + A['zg']); _, ams, _, _, _ = read(A, A['slides'] + A['zs'])
    print('%s: as it stands by the tool %.1f steps, by the one rule %.1f' % (name, am, ams))
    print('   px of the fed still that differ from the as-it-stands still, by their place from the hem\'s edge (cuff\'s side under 0): ' + '; '.join(
        '%+d to %+d px: %d' % (lo, hi, int((dif & ok & (t >= lo) & (t < hi)).sum())) for lo, hi in ((-40, -20), (-20, -14), (-14, -10), (-10, -8), (-8, -6), (-6, -4), (-4, -3), (-3, 0), (0, 4), (4, 16), (16, 40))))
    for K in KS:
        M = IF.copy(); sel = ok & (t >= -K) & (t <= 0) if K else np.zeros(len(t), bool)
        M[yy.ravel()[sel], xx.ravel()[sel]] = IA[yy.ravel()[sel], xx.ravel()[sel]]
        fm = '/tmp/wp/thr2/mixk/c%d_k%d.png' % (ci, K); Image.fromarray(M).save(fm); F = lay(fm, pts, W); os.remove(fm); ds = F['slides'] - A['slides']
        _, vt, _, rt, _ = read(F, F['slides'] + F['zg']); _, vk, _, _, _ = read(F, A['slides'] + A['zg']); _, vs, _, _, _ = read(F, F['slides'] + F['zs'])
        print('   K %2d (%6d px put back, %5d of them differed): by the tool %.1f (%+.1f; rim %+.1f) | kept lay %.1f (%+.1f) | one rule %.1f (%+.1f against the one rule) | the zero on the grid %+.2f px, between the lines %+.3f | slides mean %+.3f px'
              % (K, int(sel.sum()), int((sel & dif).sum()), vt, vt - am, rt - ar, vk, vk - am, vs, vs - ams, F['zg'] - A['zg'], F['zs'] - A['zs'], ds.mean()))
