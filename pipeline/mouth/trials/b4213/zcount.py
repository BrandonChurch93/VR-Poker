#!/usr/bin/env python3
"""zcount.py <head.glb> <weights file> [--yaw deg] [--elev deg] [--px mm] [--raises a,b,..] [--paint out.png]: Vince (2), B4238/B4306 (3). No draw, no browser.
The head in a pose (lowtops.py's read: every shape of the file at its weight), seen from far (parallel lines) from --yaw degrees to the man's right (+ = the
eye toward his -x... printed) and --elev degrees over the level; every triangle within 60 mm of the mouth's middle laid into a depth picture of --px mm a px
(0.25), the nearest one kept a px, no face left out for its side. Printed: px of each part in the mouth's opening (the joined patch of parts 1..5 that holds
the upper row), and the lower row's px for each raise of the whole lower row (_PART 2, straight up in the head) of --raises mm; each also as px of a still
whose upper row is --stillpx px wide (the count times (still px a mm / this picture's px a mm) squared)."""
import sys, os, numpy as np
from scipy import ndimage as ndi
T = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); src_txt = open(T + '/lowtops.py').read().replace('\nmain()\n', '\n'); ns = {}; exec(compile(src_txt, T + '/lowtops.py', 'exec'), ns); read = ns['read']
def opt(n, d): return float(sys.argv[sys.argv.index(n) + 1]) if n in sys.argv else d
src = sys.argv[1]; wts = dict((k, float(v)) for k, v in (p.split('=') for p in open(sys.argv[2]).read().strip().split(',')))
yaw = np.radians(opt('--yaw', 0)); elev = np.radians(opt('--elev', 13.3)); s = opt('--px', 0.25); stillpx = opt('--stillpx', 0)
raises = [float(v) for v in sys.argv[sys.argv.index('--raises') + 1].split(',')] if '--raises' in sys.argv else [0.0]
R, P, part, F, jaw, miss = read(src, wts); P = P * 1000.0; part = np.asarray(part).astype(int); F = np.asarray(F).reshape(-1, 3)
JN = np.linalg.norm(np.asarray(jaw), axis=1)
def cam(Q):   # the eye at yaw (about the head's up) and elev over the level; u right in the picture, v up, w toward the eye
    cy, sy = np.cos(yaw), np.sin(yaw); x = Q[:, 0] * cy - Q[:, 2] * sy; z = Q[:, 0] * sy + Q[:, 2] * cy; y = Q[:, 1]
    ce, se = np.cos(elev), np.sin(elev); return np.stack([x, y * ce - z * se, y * se + z * ce], 1)
up = part == 1; mid = P[up].mean(0)
def picture(Q):
    C = cam(Q); c0 = cam(mid[None])[0]; half = 60.0; n = int(2 * half / s)
    U = (C[:, 0] - c0[0] + half) / s; V = (c0[1] + half - C[:, 1]) / s; Wd = C[:, 2]
    zb = np.full((n, n), -1e9); pid = np.full((n, n), -1, int)
    tu = U[F]; tv = V[F]; keep = (tu.max(1) >= 0) & (tu.min(1) < n) & (tv.max(1) >= 0) & (tv.min(1) < n)
    for f in np.nonzero(keep)[0]:
        a, b, c = F[f]; x0, x1 = int(max(np.floor(tu[f].min()), 0)), int(min(np.ceil(tu[f].max()), n - 1)); y0, y1 = int(max(np.floor(tv[f].min()), 0)), int(min(np.ceil(tv[f].max()), n - 1))
        if x1 < x0 or y1 < y0: continue
        xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        d = (V[b] - V[c]) * (U[a] - U[c]) + (U[c] - U[b]) * (V[a] - V[c])
        if abs(d) < 1e-12: continue
        l0 = ((V[b] - V[c]) * (xs - U[c]) + (U[c] - U[b]) * (ys - V[c])) / d; l1 = ((V[c] - V[a]) * (xs - U[c]) + (U[a] - U[c]) * (ys - V[c])) / d; l2 = 1 - l0 - l1
        m = (l0 >= -1e-9) & (l1 >= -1e-9) & (l2 >= -1e-9)
        if not m.any(): continue
        w = l0 * Wd[a] + l1 * Wd[b] + l2 * Wd[c]; sub = zb[y0:y1 + 1, x0:x1 + 1]; m &= w > sub; sub[m] = w[m]; pid[y0:y1 + 1, x0:x1 + 1][m] = part[a]
    return pid
NAMES = {0: 'skin', 1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gum', 5: 'lining'}
print("%s: %d points, %d triangles; shapes the file lacks: %s; the eye %.1f deg to the side, %.1f deg over the level; %.2f mm a px" % (os.path.basename(os.path.dirname(src)) + '/' + os.path.basename(src), len(P), len(F), miss or 'none', np.degrees(yaw), np.degrees(elev), s))
for r in raises:
    Q = P.copy(); Q[(part == 2) | (('--withgum' in sys.argv) & (part == 4) & (JN > 0.5 * np.median(JN[part == 2]))), 1] += r; pid = picture(Q)
    mouth = (pid >= 1) & (pid <= 5); lab, n = ndi.label(mouth); op = lab == np.bincount(lab[pid == 1]).argmax()
    xs = np.nonzero((op & (pid == 1)).any(0))[0]; wu = (xs.max() - xs.min() + 1) * s; k = (stillpx / wu * s) ** 2 if stillpx else 0
    lo = op & (pid == 2); cols = lo.any(0)
    row = "  raise %+.1f mm: the opening %d px; " % (r, op.sum()) + ', '.join('%s %d' % (NAMES[i], (op & (pid == i)).sum()) for i in range(1, 6)) + "; upper row %.1f mm wide; lower row in %d columns = %.1f mm, greatest height %.2f mm" % (wu, cols.sum(), cols.sum() * s, lo.sum(0).max() * s)
    if k: row += " | as px of a still with the upper row %d px wide: lower row %.0f px, upper row %.0f, tongue %.0f, gum %.0f, lining %.0f" % (stillpx, lo.sum() * k, (op & (pid == 1)).sum() * k, (op & (pid == 3)).sum() * k, (op & (pid == 4)).sum() * k, (op & (pid == 5)).sum() * k)
    tc = np.nonzero((op & (pid == 3)).any(0))[0]; lc = np.nonzero(cols)[0]
    row += ' | the tongue\'s middle column less the upper row\'s over its width %+.3f' % (((tc.min() + tc.max()) / 2 - (xs.min() + xs.max()) / 2) / (xs.max() - xs.min() + 1)) + ('; the lower row\'s %+.3f' % (((lc.min() + lc.max()) / 2 - (xs.min() + xs.max()) / 2) / (xs.max() - xs.min() + 1)) if len(lc) else '')
    print(row)
    if '--paint' in sys.argv and r == raises[0]:
        from PIL import Image
        pal = {-1: (20, 20, 20), 0: (208, 191, 191), 1: (255, 15, 19), 2: (156, 221, 86), 3: (242, 219, 102), 4: (255, 39, 221), 5: (239, 219, 219)}
        im = np.zeros(pid.shape + (3,), np.uint8)
        for i, c in pal.items(): im[pid == i] = c
        Image.fromarray(im).save(sys.argv[sys.argv.index('--paint') + 1])
