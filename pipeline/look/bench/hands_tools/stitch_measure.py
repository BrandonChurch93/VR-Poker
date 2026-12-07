import sys, numpy as np
from PIL import Image
from scipy import ndimage as ndi
# python3 pipeline/look/bench/hands_tools/stitch_measure.py "FILE|name|x0,y0,x1,y1" ... : the stitch rows in a box of a picture (px; a straight run of one or two rows of thread on cloth).
# Thread is where red less blue stands THR or more over the cloth's median of it (default 14). The rows' run is the long axis of the thread's px; across it,
# in steps of a quarter px, the mean of red less blue: its peaks are the rows. Given: how many rows, how far apart (px), each row's width at half its height
# (px), the rows' red less blue at the peak and the cloth's, and the thread's own colour (the median rgb of the px in the upper half of the peaks).
THR = float(sys.argv[sys.argv.index('--thr') + 1]) if '--thr' in sys.argv else 14.0
for a in [a for a in sys.argv[1:] if '|' in a]:
    p = a.split('|'); f, name = p[0], p[1]; x0, y0, x1, y1 = [int(v) for v in p[2].split(',')]
    c = np.asarray(Image.open(f).convert('RGB'), dtype=float)[y0:y1, x0:x1]; rb = c[..., 0] - c[..., 2]; base = np.median(rb); m = rb > base + THR
    ys, xs = np.nonzero(m)
    if len(xs) < 20: print(name, 'thread px', len(xs), ': none read; cloth red less blue %.0f, most %.0f' % (base, rb.max())); continue
    q = np.stack([xs - xs.mean(), ys - ys.mean()], 1); w, v = np.linalg.eigh(q.T @ q); run = v[:, 1]; across = np.array([-run[1], run[0]])
    Y, X = np.mgrid[0:c.shape[0], 0:c.shape[1]]; t = (X - xs.mean()) * across[0] + (Y - ys.mean()) * across[1]; s = (X - xs.mean()) * run[0] + (Y - ys.mean()) * run[1]
    # the box's middle half along the run only, so that every place across is read over the same length
    keep = np.abs(s) < 0.25 * min(c.shape[0], c.shape[1]) if False else np.ones_like(t, bool)
    b = np.round(t * 4).astype(int); lo = b.min(); n = np.bincount((b - lo)[keep].ravel()); sm = np.bincount((b - lo)[keep].ravel(), weights=rb[keep].ravel()); prof = np.where(n > 8, sm / np.maximum(n, 1), base); prof = ndi.gaussian_filter1d(prof, 1.0)
    pk = [i for i in range(2, len(prof) - 2) if prof[i] == prof[max(0, i - 6):i + 7].max() and prof[i] > base + 0.35 * (prof.max() - base)]
    rows = []
    for i in pk:
        half = base + 0.5 * (prof[i] - base); l = i
        while l > 0 and prof[l] > half: l -= 1
        r = i
        while r < len(prof) - 1 and prof[r] > half: r += 1
        rows.append((i / 4.0, (r - l) / 4.0, prof[i]))
    top = m & (rb > base + 0.5 * (max(r_[2] for r_ in rows) - base)) if rows else m
    print('%-9s rows %d' % (name, len(rows)), 'apart px', [round(rows[k + 1][0] - rows[k][0], 1) for k in range(len(rows) - 1)], 'width px', [round(r_[1], 1) for r_ in rows], 'red less blue at the rows', [round(r_[2]) for r_ in rows], 'cloth %.0f' % base, 'thread rgb', np.median(c[top], 0).round().astype(int).tolist(), 'run at %.0f deg' % np.degrees(np.arctan2(run[1], run[0])))
