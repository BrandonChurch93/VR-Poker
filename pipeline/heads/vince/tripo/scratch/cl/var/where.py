import sys, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, binary_erosion
CUT = (400, 330, 880, 690)
def masks(work, tier):
    M = np.asarray(Image.open('%s/paint/vince_%s_cam_laugh.png' % (work, tier)).convert('RGB')).astype(int)[CUT[1]:CUT[3], CUT[0]:CUT[2]]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = (b - r > 16) & (b - g > 8); red = (r - g > 110) & (r - b > 110) & ~((r > 150) & (b > 150)); green = (g - r > 40) & (g - b > 60); mag = (r > 150) & (b > 150) & (g < 110) & ~tint
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    op = red | green | mag | yel | white
    return op, op | tint, {'red': red, 'green': green, 'mag': mag, 'yel': yel, 'white': white, 'tint': tint}
def far(a, b):
    rim = np.zeros(a.shape, bool); rim[0, :] = rim[-1, :] = rim[:, 0] = rim[:, -1] = True
    ea = a & ~binary_erosion(a) & ~rim; eb = b & ~binary_erosion(b) & ~rim
    da = distance_transform_edt(~eb); db = distance_transform_edt(~ea)
    return ea, eb, da, db
before, trial = sys.argv[1:3]
for t in (sys.argv[3:] or ['film', 'rough']):
    a0, b0, k0 = masks(before, t); a1, b1, k1 = masks(trial, t)
    for nm, (m0, m1) in (('first', (a0, a1)), ('second', (b0, b1))):
        ea, eb, da, db = far(m0, m1); out = []
        for e, d, w in ((ea, da, 'before'), (eb, db, 'trial')):
            ys, xs = np.nonzero(e & (d > 2.0))
            for y, x in zip(ys, xs): out.append((w, int(x) + CUT[0], int(y) + CUT[1], round(float(d[y, x]), 2), [k for k in k0 if k0[k][y, x]], [k for k in k1 if k1[k][y, x]]))
        print(t, nm, 'greatest', round(float(max(da[ea].max(), db[eb].max())), 2), 'px of an edge over 2.0:', len(out))
        for o in out[:14]: print('   ', o)
