#!/usr/bin/env python3
"""SCRATCH t2_rowlit.py <label=still.png>...: the page's own rule for "the row as lit" (tests/world.donnie.mouthpage.test.ts: px over Lum 100 with
green over 0.7 of red, 4-joined, grown from the row's middle; a tenth of its columns at each end over the middle tenth), laid on stills I hold
from the SEAT's eye (1600 x 900, 26.3 degrees, box 642,443,962,661). The page's own eye is the seat's turned 2.8 degrees, so these are not the
page's px and no bar reads them. The seed here: the 4-joined piece of such px that holds most px inside x 127 to 259, y 85 to 118 of the box, where the two
files' stills differ (the page seeds at its middle tooth column). PUT RIGHT after the first run: the largest piece of the whole box was
not the teeth (7,888 px, the same in both stills), so that print said nothing of the row.
With two stills: which columns hold fewer px of the row in the second than in the first. Nothing is written."""
import sys, numpy as np
from PIL import Image
W = np.array([0.2126, 0.7152, 0.0722]); X0, Y0, X1, Y1 = 642, 443, 962, 661; out = []
for kv in sys.argv[1:]:
    lab, p = kv.split('=', 1); im = np.asarray(Image.open(p).convert('RGB')).astype(float)[Y0:Y1, X0:X1]; ok = ((im @ W) > 100) & (im[..., 1] > 0.7 * im[..., 0])
    lab_ = np.zeros(ok.shape, int); n = 0; best = (0, 0)
    for y, x in zip(*np.nonzero(ok)):
        if lab_[y, x]: continue
        n += 1; st = [(y, x)]; lab_[y, x] = n; c = 0
        while st:
            a, b = st.pop(); c += 1
            for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                u, v = a + da, b + db
                if 0 <= u < ok.shape[0] and 0 <= v < ok.shape[1] and ok[u, v] and not lab_[u, v]: lab_[u, v] = n; st.append((u, v))
    win = lab_[85:119, 127:260]; ids, cnt = np.unique(win[win > 0], return_counts=True); best = (0, int(ids[np.argmax(cnt)])); best = (int((lab_ == best[1]).sum()), best[1])
    row = lab_ == best[1]; cols = np.nonzero(row.any(axis=0))[0]; rf, rl = cols.min(), cols.max(); tall = row[:, rf:rl + 1].sum(axis=0); tk = max(1, round(len(tall) * 0.1)); ta = (len(tall) - tk) >> 1
    L, R, M = tall[:tk].mean(), tall[-tk:].mean(), tall[ta:ta + tk].mean()
    print('%s: the row as lit %d px on x %d to %d (%d columns), a tenth %d columns: left %.1f px, right %.1f px, middle %.1f px: %.3f and %.3f; end columns %d and %d px; mean Lum of the row %.1f' % (lab, best[0], rf, rl, len(tall), tk, L, R, M, L / M, R / M, tall[0], tall[-1], float((im @ W)[row].mean())))
    out.append((row, rf, rl))
if len(out) == 2:
    a, b = out[0][0], out[1][0]; gone = a & ~b; came = b & ~a; ys, xs = np.nonzero(gone)
    print('px of the row in the first and not in the second: %d; in the second and not in the first: %d' % (gone.sum(), came.sum()))
    if gone.any():
        w = out[0][2] - out[0][1] + 1; t = [(int(((xs - out[0][1]) * 10) // w == k).sum() if False else int((((xs - out[0][1]) * 10) // w == k).sum())) for k in range(10)]
        print('   the px gone, by tenth of the row from the picture\'s left: ' + ' '.join(map(str, t)) + '; x %d to %d, y %d to %d' % (xs.min(), xs.max(), ys.min(), ys.max()))
        yy = np.nonzero(a.any(axis=1))[0]; print('   by height in the row (top third, middle third, bottom third of the row\'s y %d to %d): %s' % (yy.min(), yy.max(), ' '.join(str(int(((ys - yy.min()) * 3 // (yy.max() - yy.min() + 1) == k).sum())) for k in range(3))))
