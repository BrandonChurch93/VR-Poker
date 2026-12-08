"""eye_seen.py: what stands in the eye's opening on a still of the bound head and on his file's still of the same camera (numpy, PIL).

    python3 eye_seen.py --ours HEAD.png --noballs HEAD.noballs.png --his HIS.png [--ours-also OTHER.png ..] [--dark 50] [--box x0,y0,x1,y1] [--report x.json]

WHY: B1536 (6): from the seat at 1x the bound head's eyes read as closed or blank where his file's are open.
WHAT IT READS (seat_pair.mjs stills of one camera; nothing drawn):
 - THE OPENING: the px where the bound head's still with its eyeballs and the one without them (--also-without-balls) differ by over 8
   levels: there the ball is seen. Its count, its box, its height at its tallest column and its width at its widest row, per eye (the
   pieces of the opening, largest first).
 - WHITE ABOVE AND BELOW THE DARK (B1565 (3)): in each column of the opening that holds dark px, the opening's px above the topmost dark px
   and below the lowest one; their sums and the tallest such run, in px. The same tallest runs over the middle third of the dark's columns
   alone (the disc's own middle, where its round edge does not count as white above it).
   ABOVE THE DISC'S BODY is the reading for the bar "no white above the dark disc": the largest joined piece of the dark, over the columns
   where that piece is at least half as tall as at its tallest; in those columns the opening's px above the piece's top that are not dark
   (sum, and the most in one column). Stray dark px at a lid's edge and the white beside the disc's round edge do not count there. The
   bright point of light on the ball counts as not dark where it stands above the piece's top.
 - IN THAT SAME OPENING, on the bound head's still, on each --ours-also still (the same camera) and on his file's still: how many px are
   dark (luminance under --dark of 255: the iris and the pupil), where their middle lies from the opening's top as a share of its height
   (0 the top, 1 the bottom), the mean luminance of the dark px and of the px that are not dark (the white), and of the whole opening.
His file's eye is painted on its skin, so its opening is not read from his still; the bound head's opening is laid on it as it stands.
"""
import argparse, json
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--ours', required=True); ap.add_argument('--noballs', required=True); ap.add_argument('--his', required=True)
ap.add_argument('--ours-also', nargs='*', default=[]); ap.add_argument('--dark', type=float, default=50); ap.add_argument('--box'); ap.add_argument('--report'); a = ap.parse_args()
rd = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(np.float64)
lum = lambda x: 0.2126 * x[..., 0] + 0.7152 * x[..., 1] + 0.0722 * x[..., 2]
O = rd(a.ours); NB = rd(a.noballs); seen = np.abs(O - NB).max(2) > 8
if a.box:
    x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]; k = np.zeros_like(seen); k[y0:y1, x0:x1] = True; seen &= k
# pieces of the opening (4-neighbours)
lab = np.zeros(seen.shape, np.int32); n = 0
for y, x in zip(*np.nonzero(seen)):
    if lab[y, x]: continue
    n += 1; st = [(y, x)]; lab[y, x] = n
    while st:
        cy, cx = st.pop()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < seen.shape[0] and 0 <= nx < seen.shape[1] and seen[ny, nx] and not lab[ny, nx]: lab[ny, nx] = n; st.append((ny, nx))
sizes = sorted(((int((lab == i).sum()), i) for i in range(1, n + 1)), reverse=True)[:2]
def read(img, m):
    L = lum(img)[m]; ys = np.nonzero(m)[0]; top, bot = ys.min(), ys.max(); d = L < a.dark; yd = np.nonzero(m)[0][d]
    D = np.zeros(m.shape, bool); D[m] = d; above = 0; below = 0; tallA = 0; tallB = 0; midA = 0; midB = 0; dx = np.nonzero(D.any(0))[0]
    lo, hi = (dx.min() + (dx.max() - dx.min()) / 3.0, dx.max() - (dx.max() - dx.min()) / 3.0) if len(dx) else (0, 0)
    for x in dx:
        col = np.nonzero(m[:, x])[0]; dk = np.nonzero(D[:, x])[0]; ua = int((col < dk.min()).sum()); ub = int((col > dk.max()).sum()); above += ua; below += ub; tallA = max(tallA, ua); tallB = max(tallB, ub)
        if lo <= x <= hi: midA = max(midA, ua); midB = max(midB, ub)
    # the disc's body: the largest piece of the dark (4-neighbours), over the columns where it is at least half as tall as at its tallest
    from scipy import ndimage
    lb, k = ndimage.label(D); bodyA = bodyB = bodySumA = 0; bodyCols = 0
    if k:
        big = lb == (1 + int(np.argmax(ndimage.sum(D, lb, range(1, k + 1))))); hcol = big.sum(0); cols = np.nonzero(hcol >= 0.5 * hcol.max())[0]; bodyCols = int(len(cols))
        for x in cols:
            col = np.nonzero(m[:, x])[0]; dk = np.nonzero(big[:, x])[0]; ua = int(((col < dk.min()) & ~D[col, x]).sum()); ub = int(((col > dk.max()) & ~D[col, x]).sum()); bodyA = max(bodyA, ua); bodyB = max(bodyB, ub); bodySumA += ua
    return {'px': int(m.sum()), 'darkPx': int(d.sum()), 'darkShare': round(float(d.mean()), 3), 'notDarkPxAboveTheDarkInItsColumns': above, 'tallestSuchRunAbovePx': tallA, 'notDarkPxBelowTheDarkInItsColumns': below, 'tallestSuchRunBelowPx': tallB, 'aboveTheDiscsBody': {'columns': bodyCols, 'notDarkPxAbove': bodySumA, 'mostInOneColumnPx': bodyA, 'mostBelowInOneColumnPx': bodyB}, 'tallestRunAboveTheDarkInTheMiddleThirdOfItsColumnsPx': midA, 'tallestRunBelowTheDarkInTheMiddleThirdOfItsColumnsPx': midB,
            'darksMiddleFromTheOpeningsTop': round(float((yd.mean() - top) / max(1, bot - top)), 2) if d.any() else None,
            'darksMeanLuminance': round(float(L[d].mean()), 1) if d.any() else None, 'restsMeanLuminance': round(float(L[~d].mean()), 1) if (~d).any() else None,
            'meanLuminance': round(float(L.mean()), 1), 'meanColour': [round(float(v), 1) for v in img[m].mean(0)]}
out = {'is': 'eye_seen.py: what stands in the opening of the bound head\'s eye, on its own still and on his file\'s still of the same camera', 'ours': a.ours, 'noballs': a.noballs, 'his': a.his,
       'darkIsLuminanceUnder': a.dark, 'openingPx': int(seen.sum()), 'eyes': []}
for sz, i in sizes:
    m = lab == i; ys, xs = np.nonzero(m)
    e = {'openingPx': sz, 'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], 'tallestColumnPx': int(m.sum(0).max()), 'widestRowPx': int(m.sum(1).max()),
         'ours': read(O, m), 'hisFileInTheSameOpening': read(rd(a.his), m)}
    for p in a.ours_also: e.setdefault('oursAlso', {})[p] = read(rd(p), m)
    out['eyes'].append(e)
print(json.dumps(out, indent=1))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
