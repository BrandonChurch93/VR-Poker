# SCRATCH q1bar.py (B6138 (4)): what the copy of F3 that my sheets hold reads in the page's film row 3 box at the row's ends.
# Reads /tmp/don/f3copy.png (a copy in /tmp; sha256 printed) at the sheets' cut 1640,440 to 1960,658 (320 x 218 px). No draw, no make, no file written.
# The page's row 3 (tests/world.donnie.mouthpage.test.ts lines 524 to 531): the row's columns in order; a sixth of them at each end and the middle third;
#   light = mean Lum (0.2126 R + 0.7152 G + 0.0722 B) over every px of each column from the row's top to its end there; right over middle, left over middle.
# On a built still the row is the upper teeth's own outline. The copy holds no outline, so the row is found by a colour rule. Five rules, each named:
#   P  the page's own colour rule (lines 650 to 654, as pipeline/mouth/teethlip.py): hue 17 to 45, (max - min) / max under 0.47, 0.299 R + 0.587 G + 0.114 B
#      at least 90; the largest 4-joined piece that touches no edge of the cut and stands under 0.3 of its height.
#   C60, C95  the rule the test's head names for its row 4 (their builder's read of the copy): G over 0.70 R and Lum over 60 / over 95, inside x 60 to 259,
#      y 45 to 89 of the cut; the joined piece that holds px 155,66 (the middle tooth).
#   X  reader x2's tooth rule: (R - G) / R under 0.235 and Lum over 50; the same window and px.
#   Z  reader z2's tooth rule: G / R at least 0.72 and Lum at least 50; the same window and px.
# Two means a rule: "whole" over every px from the column's top to its end (as the page does); "tooth" over the rule's own px alone.
import hashlib, numpy as np
from PIL import Image
from scipy import ndimage
P = '/tmp/don/f3copy.png'
print('the copy:', P, 'sha256', hashlib.sha256(open(P, 'rb').read()).hexdigest()[:16], '| the cut 1640,440 to 1960,658')
im = np.asarray(Image.open(P).convert('RGB').crop((1640, 440, 1960, 658))).astype(float)
R, G, B = im[..., 0], im[..., 1], im[..., 2]
L = 0.2126 * R + 0.7152 * G + 0.0722 * B
H, W = L.shape
def page_rule():
    mx = im.max(axis=2); mn = im.min(axis=2); d = np.maximum(mx - mn, 1e-9)
    hue = np.where(mx == R, (((G - B) / d) % 6 + 6) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60
    t = (mx > 0) & (hue >= 17) & (hue <= 45) & ((mx - mn) / np.maximum(mx, 1) < 0.47) & (0.299 * R + 0.587 * G + 0.114 * B >= 90)
    lab, n = ndimage.label(t)  # 4-joined
    best, bn = 0, 0
    for k in range(1, n + 1):
        ys, xs = np.nonzero(lab == k)
        if xs.min() > 0 and ys.min() > 0 and xs.max() < W - 1 and ys.max() < H - 1 and ys.max() - ys.min() + 1 < 0.3 * H and len(xs) > bn: best, bn = k, len(xs)
    return lab == best if best else None
def seeded(t):
    m = np.zeros_like(t); m[45:90, 60:260] = True; t = t & m
    lab, _ = ndimage.label(t)
    return lab == lab[66, 155] if lab[66, 155] else None
rules = (('P', page_rule()), ('C60', seeded((L > 60) & (G > 0.70 * R))), ('C95', seeded((L > 95) & (G > 0.70 * R))),
         ('X', seeded(((R - G) / np.maximum(R, 1) < 0.235) & (L > 50))), ('Z', seeded((G / np.maximum(R, 1) >= 0.72) & (L >= 50))))
for nm, t in rules:
    if t is None: print(nm, 'no piece'); continue
    cols = []
    for x in range(W):
        ys = np.nonzero(t[:, x])[0]
        if len(ys): cols.append((x, ys[0], ys[-1]))
    n = len(cols); sixth = round(n / 6); third = round(n / 3)
    def band(a, b, whole):
        s = 0.0; c = 0
        for x, y0, y1 in cols[a:b]:
            if whole: v = L[y0:y1 + 1, x]
            else: v = L[y0:y1 + 1, x][t[y0:y1 + 1, x]]
            s += v.sum(); c += len(v)
        return s / max(1, c), c / max(1, b - a)
    out = []
    for whole in (True, False):
        l, r, m = band(0, sixth, whole), band(n - sixth, n, whole), band(third, n - third, whole)
        out.append(f"{'whole' if whole else 'tooth'}: left {l[0]:.1f}, right {r[0]:.1f}, middle {m[0]:.1f}: {l[0] / m[0]:.3f} and {r[0] / m[0]:.3f} (px a column {l[1]:.1f}, {r[1]:.1f}, {m[1]:.1f})")
    print(f"{nm}: {int(t.sum())} px in {n} columns, x {cols[0][0]} to {cols[-1][0]} of the cut; a sixth = {sixth} columns | " + ' | '.join(out))
print("the bars: 0.84 at the picture's left, 0.72 at its right. bcbbbe7c's film reads 0.701 at the right, the tip's 0.869 (the page's own logs).")
