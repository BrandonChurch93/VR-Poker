"""The edge of the cuff's hem over the sleeve in a picture: beads along it, and the dark line under it.

  python3 hem_edge.py "FILE|name|x,y;x,y;..." ... [--reach 12]

The points run along the hem's edge (within a few px), the cuff on the left hand of the walk. A strip is read along
that line (1 px steps) and across it (0.5 px steps, `--reach` px to each side; minus is the cuff's side, plus the
sleeve's). Across: the median luma at each distance; printed are the cuff's and the sleeve's luma (the medians 6 px
and more from the line), the lightest place within 5 px on the cuff's side (the rim), the darkest within 8 px on the
sleeve's side (the line under the hem), how far that lies under the sleeve's luma, and how wide it is at half that.
Along: at the rim (3 rows of the strip), the luma less its own 8 px blur: its sd, that sd over the rim's luma, and the
first repeat of it by its own correlation (the beads' pitch, px) with how strong that repeat is (0 to 1); and the same sd on the cuff 8 px in from the line, with
the rim's share over the cuff's (1 is an edge no more broken than the cloth beside it).
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

REACH = float(sys.argv[sys.argv.index('--reach') + 1]) if '--reach' in sys.argv else 12.0
for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, pts = a.split('|'); P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    L = np.asarray(Image.open(f).convert('RGB'), dtype=float) @ [0.2126, 0.7152, 0.0722]
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
    nx, ny = -ty, tx            # to the right hand of the walk: the sleeve's side
    t = np.arange(-REACH, REACH + 0.25, 0.5)
    S = ndi.map_coordinates(L, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1)
    # the line is followed: each column is slid so its steepest fall (cuff to shadow) sits at 0
    g = ndi.gaussian_filter1d(S, 1.0, axis=0); d = np.diff(g, axis=0); k0 = np.argmin(np.abs(t)); win = slice(k0 - 10, k0 + 10)
    sh = np.argmin(d[win], axis=0) - 10; sh = np.round(ndi.median_filter(sh.astype(float), 9)).astype(int)
    A = np.stack([np.roll(S[:, i], -sh[i]) for i in range(S.shape[1])], 1)
    prof = np.median(A, axis=1)
    cuff = np.median(prof[t <= -6]); sleeve = np.median(prof[t >= 6])
    ri = np.where((t >= -5) & (t <= 0.5))[0]; rim_i = ri[np.argmax(prof[ri])]
    di = np.where((t >= -0.5) & (t <= 8))[0]; dark_i = di[np.argmin(prof[di])]
    under = sleeve - prof[dark_i]; half = prof[dark_i] + under / 2
    lo = dark_i
    while lo > 0 and prof[lo] < half: lo -= 1
    hi = dark_i
    while hi < len(t) - 1 and prof[hi] < half: hi += 1
    row = A[rim_i - 1:rim_i + 2].mean(0); fine = row - ndi.gaussian_filter1d(row, 8.0); ac = np.correlate(fine, fine, 'full')[len(fine) - 1:]; ac /= ac[0]
    pk = [i for i in range(3, min(40, len(ac) - 2)) if ac[i] > ac[i - 1] and ac[i] >= ac[i + 1] and ac[i] > 0.15]
    ci = np.argmin(np.abs(t + 8.0)); crow = A[ci - 1:ci + 2].mean(0); cfine = crow - ndi.gaussian_filter1d(crow, 8.0)
    print(f'{name}: {len(s)} px of edge; cuff lum {cuff:.0f}, sleeve {sleeve:.0f}; rim {prof[rim_i]:.0f} at {t[rim_i]:+.1f} px; line under the hem {prof[dark_i]:.0f} at {t[dark_i]:+.1f} px, {under:.0f} under the sleeve, {(hi - lo) * 0.5:.1f} px wide; '
          f'along the rim: sd {fine.std():.1f} ({fine.std() / max(prof[rim_i], 1):.3f} of its lum), ' + (f'repeat every {pk[0]} px at {ac[pk[0]]:.2f}' if pk else 'no repeat over 0.15') + f'; the same on the cuff 8 px in: sd {cfine.std():.1f} ({cfine.std() / max(prof[ci], 1):.3f}); rim over cuff {fine.std() / max(prof[rim_i], 1) / max(cfine.std() / max(prof[ci], 1), 1e-6):.2f}')
