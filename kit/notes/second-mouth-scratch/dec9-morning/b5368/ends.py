# SCRATCH ends.py (B5368 (4)(b)): the upper row's ends over its middle, by the readers' own rules, on a cut of 320 x 218 px.
# usage: ends.py <name> <png> <x0,y0 of the cut in the picture> <hand box x0,y0,x1,y1 in the cut>
# Reader x2's RULE and RULE E (m458): Lum = 0.2126 R + 0.7152 G + 0.0722 B; tooth px (R - G) / R under 0.235 and Lum over 50; dark px Lum under 45 and not tooth;
#   the opening = the joined patch of tooth and dark px inside the hand box that holds the most tooth px, holes filled, each column filled from its top px to its lowest;
#   upper teeth = tooth px of the opening above the dark band between the rows (no band: above the opening's middle in that column);
#   E: three boxes each 0.10 of the upper row's width, at its left end, about the mouth's middle column, at its right end; mean Lum of the tooth px in each.
# Reader z2's tooth rule beside it: G / R at least 0.72 and Lum at least 50 (the same boxes).
# The page row's rule beside it (tests/world.donnie.mouthpage row 3): a sixth of the row's columns at each end over its middle third, mean Lum of the tooth px.
import sys, numpy as np
from PIL import Image
from scipy import ndimage
name, png, org, hb = sys.argv[1], sys.argv[2], [int(v) for v in sys.argv[3].split(',')], [int(v) for v in sys.argv[4].split(',')]
seed = [int(v) for v in sys.argv[5].split(',')] if len(sys.argv) > 5 else None  # if given: the opening is the joined patch that holds this px (the middle tooth), not the one with the most tooth px
im = np.asarray(Image.open(png).convert('RGB').crop((org[0], org[1], org[0] + 320, org[1] + 218))).astype(float)
R, G, B = im[..., 0], im[..., 1], im[..., 2]; L = 0.2126 * R + 0.7152 * G + 0.0722 * B
box = np.zeros(L.shape, bool); box[hb[1]:hb[3] + 1, hb[0]:hb[2] + 1] = True
def read(tooth, rule):
    dark = (L < 45) & ~tooth
    lab, n = ndimage.label((tooth | dark) & box, structure=np.ones((3, 3)))
    if not n: print(name, rule, 'no opening'); return
    best = 1 + int(np.argmax([(tooth & (lab == k)).sum() for k in range(1, n + 1)]))
    if seed is not None:
        best = int(lab[seed[1], seed[0]])
        if not best: print(name, rule, 'the seed is no tooth or dark px'); return
    op = ndimage.binary_fill_holes(lab == best)
    for x in range(op.shape[1]):
        ys = np.nonzero(op[:, x])[0]
        if len(ys): op[ys[0]:ys[-1] + 1, x] = True
    cols = np.nonzero(op.any(axis=0))[0]; xl, xr = cols[0], cols[-1]; mid = (xl + xr) / 2
    up = np.zeros(L.shape, bool)
    for x in cols:
        ys = np.nonzero(op[:, x])[0]; t = tooth[ys, x]; y0, y1 = ys[0], ys[-1]
        # the dark band between the rows: the longest run of px in the column that are not tooth, 2 px or more, with tooth px above it
        runs = []; k = 0
        while k < len(t):
            if not t[k]:
                j = k
                while j < len(t) and not t[j]: j += 1
                if t[:k].any(): runs.append((j - k, k))
                k = j
            else: k += 1
        if runs and max(runs)[0] >= 2: cut = max(runs)[1]
        else: cut = (len(ys) + 1) // 2
        up[ys[:cut], x] = t[:cut]
    ucols = np.nonzero(up.any(axis=0))[0]; a, b = ucols[0], ucols[-1]; w = b - a + 1; k = max(1, int(round(0.10 * w)))
    def mean(x0, x1):
        m = up[:, x0:x1 + 1]; return float(L[:, x0:x1 + 1][m].mean()) if m.any() else float('nan')
    le = mean(a, a + k - 1); ri = mean(b - k + 1, b); m0 = int(round(mid - k / 2)); mi = mean(m0, m0 + k - 1)
    s = max(1, int(round(w / 6))); t3 = w // 3; le6 = mean(a, a + s - 1); ri6 = mean(b - s + 1, b); mi3 = mean(a + t3, b - t3)
    print(f"{name} | {rule}: opening x {xl} to {xr}, upper row x {a} to {b} ({w} columns, {int(up.sum())} tooth px); tenths of {k} columns: left {le:.1f}, middle {mi:.1f} (about x {mid:.0f}), right {ri:.1f}: left over middle {le / mi:.2f}, right over middle {ri / mi:.2f}; a sixth ({s} columns) over the middle third: left {le6:.1f}, right {ri6:.1f}, middle {mi3:.1f}: {le6 / mi3:.2f} and {ri6 / mi3:.2f}")
    return up
u = read(((R - G) / np.maximum(R, 1) < 0.235) & (L > 50), "x2's tooth rule")
u2 = read((G / np.maximum(R, 1) >= 0.72) & (L >= 50), "z2's tooth rule")
u3 = read(((R - G) / np.maximum(R, 1) < 0.40) & (L > 55), "a looser tooth rule of mine ((R - G) / R under 0.40, Lum over 55)")
for nm, uu in (('z2', u2), ('loose', u3)):
    if uu is not None:
        o = im.copy(); o[uu] = 0.5 * o[uu] + 0.5 * np.array([0, 255, 0]); Image.fromarray(o.astype(np.uint8)).resize((960, 654), Image.NEAREST).save(f"/tmp/s100/ends.{name}.{nm}.png")
if u is not None:
    o = im.copy(); o[u] = 0.5 * o[u] + 0.5 * np.array([0, 255, 0]); Image.fromarray(o.astype(np.uint8)).resize((960, 654), Image.NEAREST).save(f"/tmp/s100/ends.{name}.png")
