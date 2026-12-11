# row_width_page.py: the standing sheet row's own method (tests/hands.cuff-stitch.test.ts, rowsOf: the mean of red less blue for every
# line, a row is a peak ROW_OVER = 12 or more over the cloth's median, its width at half its height, crossings taken between lines) turned
# on a PAGE: stills kept in /tmp and /tmp copies of the approved pictures (the approved files are not opened; no draw). A read, no bar.
#   python3 row_width_page.py "STILL|NAME|x,y;...|W|F0|F1" ...      (cloth_rows.py read's own arguments; its lay() is run as it stands)
# Lines are 1 px wide, counted from the seen edge inward, over the part given; the median is taken over the lines from the edge to 0.070 W
# past the far twin. Printed for each twin row: the peak over the median (of 255), the width in px, and the width as a share of the cuff's
# length, the cuff's length taken as the twins' distance over 0.140 (the test's words give the copies' twins 0.143 to 0.150 apart on cuffs
# 147 to 153 px long, and ours' sheet has them 0.140 apart).
import sys, numpy as np
src = open('/tmp/wp/thr2/cloth_rows.py').read().split('\n'); exec('\n'.join(src[11:32]))
for a in sys.argv[1:]:
    f, name, pts, W, f0, f1 = a.split('|'); W = float(W); px, dist, al = lay(f, pts, W); p, d, lu, rb, e, r1, r2, box, span = bands(px, dist, al, W, float(f0), float(f1))
    di = np.floor(d + 0.5).astype(int); n = int(r2 + 0.070 * W) + 1; prof = np.array([rb[di == k].mean() for k in range(n)]); base = float(np.median(prof)); out = []
    for rk in (r1, r2):
        i = max(range(max(rk - 2, 1), min(rk + 3, n - 1)), key=lambda k: prof[k]); v = prof[i]; half = base + 0.5 * (v - base); l = i
        while l > 0 and prof[l - 1] > half: l -= 1
        r = i
        while r < n - 1 and prof[r + 1] > half: r += 1
        left = l - (prof[l] - half) / (prof[l] - prof[l - 1]) if l > 0 else l; right = r + (prof[r] - half) / (prof[r] - prof[r + 1]) if r < n - 1 else r
        out.append((v - base, right - left))
    cuff = (r2 - r1) / 0.140
    print('%s: median %+.1f; twins %d px apart, cuff taken %.0f px | first row: peak %+.1f over, %.2f px wide = %.4f | second row: peak %+.1f over, %.2f px wide = %.4f'
          % (name, base, r2 - r1, cuff, out[0][0], out[0][1], out[0][1] / cuff, out[1][0], out[1][1], out[1][1] / cuff))
