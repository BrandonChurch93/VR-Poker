# front nose numbers on a pair picture (tile left, render right)
import sys, json, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
p = sys.argv[1] if len(sys.argv) > 1 else '/tmp/vh/tr/A_pair.png'
im = np.asarray(Image.open(p).convert('RGB')).astype(float); W = im.shape[1] // 2
PD = 167.0; EYE = 388; cx = 600
res = {}
for nm, x0 in (('tile', 0), ('render', W)):
    g = gaussian_filter(im[:, x0:x0 + W].mean(2), 1.2)
    col = g[485:545, cx - 4:cx + 5].mean(1)
    bot = 485 + int(np.argmin(np.diff(col)))          # the middle column darkens fastest here: the tip's under edge
    def sides(r, lo=6, hi=48):
        row = g[r - 1:r + 2].mean(0); d = np.diff(row)
        L = cx - hi + int(np.argmax(d[cx - hi:cx - lo])); R = cx + lo + int(np.argmin(d[cx + lo:cx + hi]))
        return L - cx, R - cx
    w = {k: sides(bot - k) for k in (6, 10, 14, 18)}
    # wings: outermost strong edge between 35 and 80 px from the middle on the rows 15 to 45 px above the tip's bottom
    wl = []; wr = []
    for r in range(bot - 45, bot - 14, 3):
        row = g[r - 1:r + 2].mean(0); d = np.diff(row)
        wl.append(cx - 80 + int(np.argmin(d[cx - 80:cx - 35])) - cx); wr.append(cx + 35 + int(np.argmax(d[cx + 35:cx + 80])) - cx)
    res[nm] = {"tipUnderEdgeRow": bot, "tipBottomUnderEyeRowPD": round((bot - EYE) / PD, 3),
               "tipWidePx": {f"{k}pxAboveBottom": [w[k][0], w[k][1], w[k][1] - w[k][0]] for k in w},
               "tipWidePD_10pxAbove": round((w[10][1] - w[10][0]) / PD, 3),
               "wingsOuterPx": [int(np.median(wl)), int(np.median(wr))], "acrossWingsPD": round((np.median(wr) - np.median(wl)) / PD, 3)}
print(json.dumps(res, indent=1))
