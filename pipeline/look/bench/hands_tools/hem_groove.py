"""The groove under the cuff's hem in a picture, as a reader measured it (ruling B2684, 3): its lowest lum and its
width over the button's length.

  python3 hem_groove.py "FILE|name|x,y;x,y;...|x0,y0,x1,y1" ... [--reach 16] [--over 55]

The points run along the hem's edge (within a few px), the cuff on the left hand of the walk; the box holds the button
and cloth, no skin (as button_measure.py takes it, `--over` its red less blue). Lum is the reader's: 0.299 r + 0.587 g
+ 0.114 b. A strip is read along the line (1 px steps) and square across it (0.5 px steps, `--reach` px each way; plus
is the sleeve's side); each column is slid so its steepest fall sits at 0, as hem_edge.py does.
Printed: the cuff's and the sleeve's lum (medians 8 px and more from the line); the groove's lowest lum two ways, on
the strip's median across (the middle of the hem's run) and as the tenth lowest of the columns' own lowest (so nine
tenths of the run are no darker); the groove's width, the length square across the hem over which the median lies
under the level halfway between its lowest and the lower of the cuff and the sleeve, and the same as a reader cuts it,
along a line of the picture (the width over the greater of the hem's run's two direction cosines); the button's length
(its longer axis); the cut width over that length; and the fall and the rise, the px square across the hem between
0.8 and 0.2 of the drop from the cuff's lum to the lowest and from the sleeve's (a roll falls slowly into its groove, a
flat lip at once).
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi


def opt(name, default):
    return float(sys.argv[sys.argv.index(name) + 1]) if name in sys.argv else default


REACH, OVER = opt('--reach', 16.0), opt('--over', 55.0)
for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, pts, box = a.split('|')
    rgb = np.asarray(Image.open(f).convert('RGB'), dtype=float)
    L = rgb @ [0.299, 0.587, 0.114]
    P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
    nx, ny = -ty, tx
    t = np.arange(-REACH, REACH + 0.25, 0.5)
    S = ndi.map_coordinates(L, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1)
    g = ndi.gaussian_filter1d(S, 1.0, axis=0); d = np.diff(g, axis=0); k0 = int(np.argmin(np.abs(t))); win = slice(k0 - 10, k0 + 10)
    sh = np.argmin(d[win], axis=0) - 10; sh = np.round(ndi.median_filter(sh.astype(float), 9)).astype(int)
    A = np.stack([np.roll(S[:, i], -sh[i]) for i in range(S.shape[1])], 1)
    prof = np.median(A, axis=1)
    cuff = float(np.median(prof[t <= -8])); sleeve = float(np.median(prof[t >= 8]))
    near = np.where((t >= -1) & (t <= 10))[0]; di = int(near[np.argmin(prof[near])]); low = float(prof[di])
    each = np.sort(ndi.gaussian_filter1d(A, 1.0, axis=0)[near].min(axis=0)); tenth = float(each[len(each) // 10])
    level = low + 0.5 * (min(cuff, sleeve) - low)
    lo = di
    while lo > 0 and prof[lo] < level: lo -= 1
    hi = di
    while hi < len(t) - 1 and prof[hi] < level: hi += 1
    wide = (hi - lo) * 0.5
    # the fall from the cuff into the groove and the rise out of it onto the sleeve: px between 0.8 and 0.2 of each drop
    def run(side, top):
        hi8, lo2 = low + 0.8 * (top - low), low + 0.2 * (top - low)
        k = di
        while 0 < k < len(t) - 1 and prof[k] < lo2: k += side
        a = t[k] - side * 0.5 * (prof[k] - lo2) / max(prof[k] - prof[k - side], 1e-6)
        while 0 < k < len(t) - 1 and prof[k] < hi8: k += side
        b = t[k] - side * 0.5 * (prof[k] - hi8) / max(prof[k] - prof[k - side], 1e-6)
        return abs(b - a)
    fall, rise = run(-1, cuff), run(1, sleeve)
    cut = wide / max(abs(float(np.mean(nx))), abs(float(np.mean(ny))))
    x0, y0, x1, y1 = [int(v) for v in box.split(',')]
    p = rgb[y0:y1, x0:x1]; m = ndi.binary_opening((p[..., 0] - p[..., 2]) >= OVER, iterations=1); lab, k = ndi.label(m)
    if k == 0:
        print(f'{name}: no button in the box'); continue
    m = lab == 1 + int(np.argmax(ndi.sum(m, lab, range(1, k + 1)))); ys, xs = np.nonzero(m)
    q = np.stack([xs - xs.mean(), ys - ys.mean()], 1); w, v = np.linalg.eigh(q.T @ q / len(q)); long_ = float(np.ptp(q @ v[:, 1]) + 1)
    print(f'{name}: cuff lum {cuff:.0f}, sleeve {sleeve:.0f}; the groove\'s lowest {low:.0f} on the middle of the run, {tenth:.0f} at its darkest tenth; '
          f'{wide:.1f} px wide square across, {cut:.1f} px as a line of the picture cuts it; the button {long_:.0f} px long; the groove over the button {cut / long_:.2f}; the fall into it from the cuff {fall:.1f} px, the rise onto the sleeve {rise:.1f} px')
