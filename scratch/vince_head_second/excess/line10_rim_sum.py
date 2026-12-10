#!/usr/bin/env python3
"""line10_rim_sum.py <tier> <line10_rims.py> -- run in the head's tree. A SUM BY FILES ALONE for the lead's B5870 (4): what a form of
my own choosing on the lower rim near the corners would do to line 10 (the laugh's opening from the front at 0.04 and 0.076 of its
width from his left corner; asked 0.045 to 0.085 and 0.092 to 0.132). No make, no draw, no file written, NO BAR.
THE FORM SUMMED: in jawOpen's move alone (the rest's places are not touched), the skin of the lower lip near each corner is carried
less far down, so that at the laugh's weight (jawOpen 0.50) it stands A mm higher: full from 4 to 10 mm inside the corner, rising
from 0 at the corner itself over the first 4 mm, falling to 0 at 18 mm inside the corner (where teeth show); full from the lip's
mid-opening line down to 3 mm under the lower rim, falling to 0 at 12 mm under it; skin points alone (showing or behind the lips),
both corners alike. A = 2.0 to 4.5 mm. The row's own picture is line10_rims.py's (carried by running it) drawn again per A.
Printed per A: the width, the row's two numbers and whether each is inside its band, the same two at his right corner, points
moved, and the cells of the placed opening near his left corner (corner to 0.15 of the width) that showing skin covers, by what
they show on the placed file (the skin behind the lips, the lining, gums, a tooth, the tongue)."""
import sys, io, contextlib
sys.dont_write_bytecode = True
import numpy as np
from scipy import ndimage
tier = sys.argv[1]; ns = {'__name__': 'carried'}; old = sys.argv; sys.argv = ['x', tier]
with contextlib.redirect_stdout(io.StringIO()) as o: exec(compile(open(old[2]).read(), old[2], 'exec'), ns)
sys.argv = old; print(o.getvalue().splitlines()[0]); print(o.getvalue().splitlines()[1])
P0, D, LAUGH, T, part, num, name, behind, CELL, names, inside, rim = (ns[k] for k in 'P0 D LAUGH T part num name behind CELL h inside rim'.split()); names = names['names']; n = len(P0)
def pose(dJaw):
    P = P0.copy()
    for k in names:
        w = LAUGH.get(k, 0)
        if w: P = (P + (dJaw if k == 'jawOpen' else D[k]) * np.float32(w)).astype(np.float32)
    return P.astype(np.float64)
def picture(P):
    x0, x1, y0, y1 = P[rim, 0].min() - 0.012, P[rim, 0].max() + 0.012, P[rim, 1].min() - 0.012, P[rim, 1].max() + 0.012
    w = int((x1 - x0) / CELL); hh = int((y1 - y0) / CELL); X = (P[:, 0] - x0) / CELL; Y = (y1 - P[:, 1]) / CELL; Z = P[:, 2]
    depth = np.full((hh, w), -1e9); shows = np.zeros((hh, w), np.uint8); tri = np.full((hh, w), -1, np.int32)
    for t, (a, bb, c) in enumerate(T):
        if not all(-5 < X[i] < w + 5 and -5 < Y[i] < hh + 5 for i in (a, bb, c)): continue
        if part[a] == num['skin']: kind = 2 if (behind[a] or behind[bb] or behind[c]) else 1
        else: kind = 2 if part[a] in inside else 3
        cx0 = max(int(np.floor(min(X[a], X[bb], X[c]))), 0); cx1 = min(int(np.ceil(max(X[a], X[bb], X[c]))), w - 1)
        cy0 = max(int(np.floor(min(Y[a], Y[bb], Y[c]))), 0); cy1 = min(int(np.ceil(max(Y[a], Y[bb], Y[c]))), hh - 1)
        if cx1 < cx0 or cy1 < cy0: continue
        den = (Y[bb] - Y[c]) * (X[a] - X[c]) + (X[c] - X[bb]) * (Y[a] - Y[c])
        if abs(den) < 1e-12: continue
        px, py = np.meshgrid(np.arange(cx0, cx1 + 1) + 0.5, np.arange(cy0, cy1 + 1) + 0.5)
        la = ((Y[bb] - Y[c]) * (px - X[c]) + (X[c] - X[bb]) * (py - Y[c])) / den; lb = ((Y[c] - Y[a]) * (px - X[c]) + (X[a] - X[c]) * (py - Y[c])) / den; lc = 1 - la - lb
        z = la * Z[a] + lb * Z[bb] + lc * Z[c]; ok = (la >= 0) & (lb >= 0) & (lc >= 0) & (z > depth[cy0:cy1 + 1, cx0:cx1 + 1])
        depth[cy0:cy1 + 1, cx0:cx1 + 1][ok] = z[ok]; shows[cy0:cy1 + 1, cx0:cx1 + 1][ok] = kind; tri[cy0:cy1 + 1, cx0:cx1 + 1][ok] = t
    lab, cnt = ndimage.label(shows == 2, structure=[[0, 1, 0], [1, 1, 1], [0, 1, 0]]); sizes = np.bincount(lab.ravel()); sizes[0] = 0; patch = lab == int(sizes.argmax())
    cols = np.nonzero(patch.any(0))[0]; return dict(x0=x0, y1=y1, shape=(hh, w), shows=shows, tri=tri, patch=patch, left=int(cols.min()), right=int(cols.max()) + 1)
def reads(pic):
    wide = pic['right'] - pic['left']; r3 = lambda v: round(v * 1000) / 1000
    L = [r3(pic['patch'][:, int(pic['right'] - s * wide) - 1].sum() / wide) for s in (0.04, 0.076)]; R = [r3(pic['patch'][:, int(pic['left'] + s * wide)].sum() / wide) for s in (0.04, 0.076)]
    return round(wide * CELL * 1000, 1), L, R
base = picture(pose(D['jawOpen'])); P = pose(D['jawOpen']); wide = base['right'] - base['left']
print('  the placed file by this tool: wide %.1f mm; his left corner %s; his right corner %s' % reads(base))
xc = base['x0'] + base['right'] * CELL; xl = base['x0'] + base['left'] * CELL; col = np.clip(((P[:, 0] - base['x0']) / CELL).astype(int), 0, base['shape'][1] - 1)
has = base['patch'].any(0); top = np.where(has, base['patch'].argmax(0), 0); bot = np.where(has, base['shape'][0] - 1 - base['patch'][::-1].argmax(0), 0)
yTop = base['y1'] - top * CELL; yBot = base['y1'] - (bot + 1) * CELL; yMid = (yTop + yBot) / 2
u = np.where(P[:, 0] > 0, xc - P[:, 0], P[:, 0] - xl) * 1000; ss = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
f = np.where(u < 4, ss(u / 4), np.where(u <= 10, 1.0, 1 - ss((u - 10) / 8))); f[u <= 0] = 0
under = (yBot[col] - P[:, 1]) * 1000; v = np.where(under <= 3, 1.0, 1 - ss((under - 3) / 9)); v[P[:, 1] > yMid[col]] = 0; v[~has[col]] = 0
wgt = f * v * (part == num['skin']); moved = wgt > 1e-3
print('  the form\'s points: %d skin points with a share over 0.001 (%d with the whole lift), %d of them named behind the lips; his left side %d, his right side %d' % (moved.sum(), (wgt > 0.999).sum(), (moved & behind).sum(), (moved & (P[:, 0] > 0)).sum(), (moved & (P[:, 0] < 0)).sum()))
band = ((0.045, 0.085), (0.092, 0.132)); zone = np.zeros(base['shape'], bool); zone[:, int(base['right'] - 0.15 * wide):base['right']] = True
kindOf = lambda t: 'the skin behind the lips' if part[T[t][0]] == num['skin'] else name[int(part[T[t][0]])]
print('  A mm | wide mm | his left corner at 0.04, 0.076 (inside the band?) | his right corner | cells of the placed opening, corner to 0.15, that showing skin covers: by what they show on the placed file')
for A in (2.0, 2.5, 3.0, 3.5, 4.0, 4.5):
    dJ = D['jawOpen'].copy(); dJ[:, 1] += (A / 1000 * wgt / LAUGH['jawOpen']).astype(np.float32); pic = picture(pose(dJ)); w_, L, R = reads(pic)
    same = pic['shape'] == base['shape'] and abs(pic['x0'] - base['x0']) < 1e-9 and abs(pic['y1'] - base['y1']) < 1e-9
    kinds = {}
    if same:
        for gy, gx in zip(*np.nonzero(base['patch'] & zone & (pic['shows'] == 1))): k = kindOf(int(base['tri'][gy, gx])); kinds[k] = kinds.get(k, 0) + 1
    print('  %.1f | %.1f | %.3f, %.3f (%s, %s) | %.3f, %.3f | %s' % (A, w_, L[0], L[1], *['inside' if lo <= x <= hi else 'OUTSIDE' for x, (lo, hi) in zip(L, band)], R[0], R[1], (', '.join('%s %d (%.1f mm2)' % (k, c, c * 0.04) for k, c in sorted(kinds.items(), key=lambda kv: -kv[1])) or 'none') if same else 'the picture\'s frame moved: not counted'))
