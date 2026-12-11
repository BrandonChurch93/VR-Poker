# hem_rows_g.py = hem_rows_f.py with env HEM_NEAR, HEM_LAG, HEM_SEARCH (the lay's windows; unset = as it stands) and HEM_ZERO=sub (the zero between the grid's lines). A read on paper for B6066 (2).
# hem_rows_f.py = hem_rows.py word for word, with one thing added: HEM_FIT_DIR and HEM_FIT_MODE=save keep the lay the tool finds on a still
# (each column's slide and the zero, by the cuff's side); HEM_FIT_DIR alone lays that kept lay on another still in place of its own.
# It answers: did the hem's numbers move in the PICTURE, or by where the tool laid itself? Control: the kept lay on its own still gives hem_rows.py's numbers.
"""The hem of the cuff over the sleeve, read for the hem's bars (H1n) to (H5n). Today's tool (9 December); it follows hem_edge.py's way of
walking the edge and adds the reads that tool does not print.

  python3 hem_bars.py "FILE|name|x,y;x,y;...|W" ...

The points run along the hem's edge (within 10 px), the cuff on the left hand of the walk, the sleeve on the right. W is the cuff's
width in px there (given by hand, written in hem_places.txt). A strip is read along the line (1 px steps) and across it (0.5 px
steps, 0.20 W to each side). In each column the steepest fall from the cuff into the shade under it is found (searched
16 px each way, 2 px blur); a curve of the second order is laid through those places along the edge (four rounds, the columns more
than 1.5 px or 1.5 sd off it left out) and each column is slid so that curve lies at 0: the edge is taken as a smooth line, as the eye takes it. Then, twice,
each column is laid on the median of all (6 px each way, least squares within 14 px of the edge, 1 px blur), those slides smoothed by the same
curve; last, 0 is set at the steepest fall of the median across (1 px blur), so the read does not hang on where the hand's line lies. Across, the median luma (Rec. 709 of the 8 bit values) at each distance:
  cuff    the median from 0.06 W to 0.18 W in from the edge (the stitch rows lie there; a median passes them)
  sleeve  the median from 0.06 W to 0.18 W out from the edge
  rim     the highest within 0.045 W in from the edge, over the cuff's                         (H1n)
  width   the run about that highest place that stays over cuff + half (rim - cuff), px and over W   (H2n)
  last 3  the mean of the 3 px in from the edge, over the cuff's                                (H3n)
  shade   the lowest within 0.045 W out from the edge, over the sleeve's; its width at half its depth, px and over W   (H4n)
  teeth   along the rim's row (3 rows of the strip): the sd of the luma less its own 8 px blur, over the rim's luma   (H5n)
"""
import sys
import os, numpy as np
from PIL import Image
from scipy import ndimage as ndi

for a in [a for a in sys.argv[1:] if '|' in a]:
    f, name, pts, W = a.split('|'); W = float(W); P = np.array([[float(v) for v in q.split(',')] for q in pts.split(';')])
    RGB = np.asarray(Image.open(f).convert('RGB'), dtype=float); L = RGB @ [0.2126, 0.7152, 0.0722]; RB = RGB[..., 0] - RGB[..., 2]
    seg = np.linalg.norm(np.diff(P, axis=0), axis=1); cum = np.concatenate([[0], np.cumsum(seg)])
    s = np.arange(0, cum[-1], 1.0); x = np.interp(s, cum, P[:, 0]); y = np.interp(s, cum, P[:, 1])
    tx = np.gradient(ndi.gaussian_filter1d(x, 4)); ty = np.gradient(ndi.gaussian_filter1d(y, 4)); n = np.hypot(tx, ty); tx, ty = tx / n, ty / n
    nx, ny = -ty, tx
    R = 0.20 * W; t = np.arange(-R - 10, R + 10.25, 0.5)
    S = ndi.map_coordinates(L, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1, mode='nearest')
    g = ndi.gaussian_filter1d(S, 4.0, axis=0); d = np.diff(g, axis=0); k0 = int(np.argmin(np.abs(t))); SW = int(os.environ.get("HEM_SEARCH", "32")); win = slice(k0 - SW, k0 + SW)
    raw = (np.argmin(d[win], axis=0) - SW) * 0.5; col = np.arange(len(raw), dtype=float); keep = np.ones(len(raw), bool)
    for _ in range(4):
        co = np.polyfit(col[keep], raw[keep], 2); fit = np.polyval(co, col); keep = np.abs(raw - fit) <= max(1.5, 1.5 * np.std(raw[keep] - fit[keep]))
    print('   raw0 ' + ' '.join('%.1f' % v for v in raw)); print('   fit0 ' + ' '.join('%.3f' % v for v in fit)); print('   kept0 %d of %d' % (keep.sum(), len(keep)))
    def slid(fit):
        return np.stack([np.interp(t + fit[i], t, S[:, i]) for i in range(S.shape[1])], 1)
    def smooth(raw):
        keep = np.ones(len(raw), bool)
        for _ in range(4):
            co = np.polyfit(col[keep], raw[keep], 2); f2 = np.polyval(co, col); keep = np.abs(raw - f2) <= max(1.5, 1.5 * np.std(raw[keep] - f2[keep]))
        return f2
    A = slid(fit); NW = float(os.environ.get("HEM_NEAR", "14")); NL = int(os.environ.get("HEM_LAG", "12")); near = np.abs(t) <= NW; lags = np.arange(-NL, NL + 1)
    for _ in range(2):          # each column laid on the median of all, 6 px each way, the slides smoothed the same way
        p0 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); G = ndi.gaussian_filter1d(A, 2.0, axis=0)
        best = np.array([lags[np.argmin([np.mean((np.roll(G[:, i], -k)[near] - p0[near]) ** 2) for k in lags])] for i in range(A.shape[1])]) * 0.5
        print('   best ' + ' '.join('%.1f' % v for v in best)); print('   smth ' + ' '.join('%.3f' % v for v in smooth(best)))
        fit = fit + smooth(best); A = slid(fit)
    p1 = ndi.gaussian_filter1d(np.median(A, axis=1), 2.0); z = np.where(np.abs(t) <= 8)[0][:-1]; zero = t[z[np.argmin(np.diff(p1)[z])]] + 0.25
    if os.environ.get('HEM_ZERO') == 'sub':   # hem_rows_g.py: the zero taken between the grid's lines (a curve of the second order through the fall's three lines)
        dz = np.diff(p1); iz = z[np.argmin(dz[z])]; zero = t[iz] + 0.25 + 0.5 * 0.5 * (dz[iz - 1] - dz[iz + 1]) / (dz[iz - 1] - 2 * dz[iz] + dz[iz + 1])
    fit = fit + zero; A = slid(fit)      # 0 is the steepest fall of the median across (1 px blur)
    if os.environ.get('HEM_FIT_DIR'):    # hem_rows_f.py: the lay (each column's slide and the zero) kept from one still and laid on another
        fp = '%s/%s.npy' % (os.environ['HEM_FIT_DIR'], name.split()[-1])
        if os.environ.get('HEM_FIT_MODE') == 'save': np.save(fp, fit)
        else: fit = np.load(fp); A = slid(fit)
    prof = np.median(A, axis=1)
    cuff = np.median(prof[(t <= -0.06 * W) & (t >= -0.18 * W)]); sleeve = np.median(prof[(t >= 0.06 * W) & (t <= 0.18 * W)])
    ri = np.where((t >= -0.045 * W) & (t <= 0))[0]; rim_i = ri[np.argmax(prof[ri])]; rim = prof[rim_i]
    half = cuff + (rim - cuff) / 2; lo = hi = rim_i
    while lo > 0 and prof[lo - 1] > half: lo -= 1
    while hi < len(t) - 1 and prof[hi + 1] > half: hi += 1
    wid = (hi - lo + 1) * 0.5 if rim > cuff else 0.0
    last3 = prof[(t >= -3) & (t < 0)].mean()
    di = np.where((t >= 0) & (t <= 0.045 * W))[0]; dk = di[np.argmin(prof[di])]; dark = prof[dk]; h2 = dark + (sleeve - dark) / 2; a0 = a1 = dk
    while a0 > 0 and prof[a0 - 1] < h2: a0 -= 1
    while a1 < len(t) - 1 and prof[a1 + 1] < h2: a1 += 1
    dw = (a1 - a0 + 1) * 0.5 if dark < sleeve else 0.0
    row = A[rim_i - 1:rim_i + 2].mean(0); fine = row - ndi.gaussian_filter1d(row, 8.0)
    print(f'{name}: {len(s)} px of edge, W {W:.0f}; cuff lum {cuff:.1f}, sleeve {sleeve:.1f}; rim {rim / cuff:.3f} at {t[rim_i]:+.1f} px; '
          f'width {wid:.1f} px = {wid / W:.3f}; last 3 px {last3 / cuff:.3f}; shade {dark / sleeve:.3f} at {t[dk]:+.1f} px, {dw:.1f} px = {dw / W:.3f}; teeth {fine.std() / rim:.3f}')
    if '--rows' in sys.argv:      # the stitch rows: red less blue across the hem, by the same walk and the same slides
        S0 = S; S = ndi.map_coordinates(RB, [y[None, :] + t[:, None] * ny[None, :], x[None, :] + t[:, None] * nx[None, :]], order=1, mode='nearest'); B = slid(fit); S = S0
        q = ndi.gaussian_filter1d(np.quantile(B, 0.75, axis=1), 1.0); inn = (t >= -0.20 * W) & (t <= -2); base = np.median(q[inn]); ii = np.where(inn)[0]
        pk = [i for i in ii[1:-1] if q[i] >= q[i - 1] and q[i] > q[i + 1] and q[i] - base >= 0.35 * (q[ii].max() - base)]
        print('   rows: ' + '; '.join(f'{-t[i]:.1f} px = {-t[i] / W:.3f} W in, red less blue {q[i]:+.0f} (cloth {base:+.0f}), luma over the cuff {prof[i] / cuff:.2f}' for i in pk[::-1]))
        print('   rb ' + ' '.join(f'{v:.0f}' for v in np.interp(-np.arange(0.0, 0.2001, 0.005) * W, t, q)))
        print('   lu ' + ' '.join(f'{v:.2f}' for v in np.interp(-np.arange(0.0, 0.2001, 0.005) * W, t, prof) / cuff))
    if '--prof' in sys.argv: print('   ' + ' '.join(f'{v:.2f}' for v in prof[(t >= -26) & (t <= 14)]))
