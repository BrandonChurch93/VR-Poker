#!/usr/bin/env python3
"""vcentre.py <vince-head.rough.glb> <far name> [--eye x,y,z --aim x,y,z] [--n 4]: B3718 (2), a guess put to the numbers, not a finding about the page's
drawer. The guess: where a triangle of the piece covers a sample of a px but not the px's middle, its depth is taken at the middle, off the triangle,
and a triangle seen nearly edge-on (a steep depth across it) then reads nearer than the skin. This file (vsliver.py's pose; the page's pose by
vposecheck.py) lists the px where that would happen: the px's middle not on the triangle, one of n by n points of the px on it, the triangle's front to
the eye, its plane's depth at the middle less than the nearest front-facing thing's there. Printed: those px that stand 3 px or more from every px
where this file sees the piece nearest (the opening), each with its triangle, part, the points covered and how far before the skin the plane reads;
then the page's dots (fardots' flat pair of /tmp/mouth-proof/fardots/<name>, outside the same opening grown the same way) and how many are among them."""
import sys, numpy as np
from PIL import Image
src = open('/tmp/mi/vsliver.py').read().split('\ndef main():')[0]; argv = sys.argv[:]; sys.argv = argv[:2]; exec(src)
def opt(n, d, f=lambda s: np.array([float(x) for x in s.split(',')])):
    if n in argv: i = argv.index(n); v = f(argv[i + 1]); del argv[i:i + 2]; return v
    return d
EYE = opt('--eye', EYE); AIM = opt('--aim', AIM); N = opt('--n', 4, int)
P, part, F, miss = read(argv[1]); Pw = (M @ np.c_[P, np.ones(len(P))].T).T[:, :3]; f = AIM - EYE; f /= np.linalg.norm(f); r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, f)
V = np.c_[(Pw - EYE) @ r, (Pw - EYE) @ u, (Pw - EYE) @ f]; k = 1 / np.tan(np.radians(FOV / 2)); S = np.c_[(V[:, 0] * k / (W / H) / V[:, 2] + 1) / 2 * W, (1 - V[:, 1] * k / V[:, 2]) / 2 * H]; depth = V[:, 2]
tp = part[F].max(1); NAME = {1: 'upper row', 2: 'lower row', 3: 'tongue', 4: 'gum', 5: 'hollow'}
def bary(t, gx, gy):
    p, q, s = S[F[t]]; d = (q[1] - s[1]) * (p[0] - s[0]) + (s[0] - q[0]) * (p[1] - s[1])
    if d >= -1e-12: return None
    w0 = ((q[1] - s[1]) * (gx - s[0]) + (s[0] - q[0]) * (gy - s[1])) / d; w1 = ((s[1] - p[1]) * (gx - s[0]) + (p[0] - s[0]) * (gy - s[1])) / d; return w0, w1, 1 - w0 - w1
def box(t):
    p, q, s = S[F[t]]; return max(int(np.floor(min(p[0], q[0], s[0]))), 0), min(int(np.floor(max(p[0], q[0], s[0]))), W - 1), max(int(np.floor(min(p[1], q[1], s[1]))), 0), min(int(np.floor(max(p[1], q[1], s[1]))), H - 1)
Z = np.full((H, W), 1e9); T = np.full((H, W), -1)
for t in range(len(F)):
    x0, x1, y0, y1 = box(t)
    if x1 < x0 or y1 < y0: continue
    gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5); b = bary(t, gx, gy)
    if b is None: continue
    ins = (b[0] >= 0) & (b[1] >= 0) & (b[2] >= 0)
    if not ins.any(): continue
    z = 1 / np.where(ins, b[0] / depth[F[t, 0]] + b[1] / depth[F[t, 1]] + b[2] / depth[F[t, 2]], 1); sub = Z[y0:y1 + 1, x0:x1 + 1]; win = ins & (z < sub); sub[win] = z[win]; T[y0:y1 + 1, x0:x1 + 1][win] = t
mine = (T >= 0) & (tp[np.maximum(T, 0)] >= 1) & (tp[np.maximum(T, 0)] <= 5)
def grow(m, n):
    o = m.copy()
    for _ in range(n): o[1:] |= o[:-1].copy(); o[:-1] |= o[1:].copy(); o[:, 1:] |= o[:, :-1].copy(); o[:, :-1] |= o[:, 1:].copy()
    return o
near = grow(mine, 3); g = (np.arange(N) + 0.5) / N; found = {}
for t in np.nonzero((tp >= 1) & (tp <= 5))[0]:
    x0, x1, y0, y1 = box(t)
    if x1 < x0 or y1 < y0 or bary(t, 0, 0) is None: continue
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if near[y, x] or T[y, x] < 0: continue
            c = bary(t, x + 0.5, y + 0.5)
            if min(c) >= 0: continue
            sx, sy = np.meshgrid(x + g, y + g); b = bary(t, sx, sy); n = int(((b[0] >= 0) & (b[1] >= 0) & (b[2] >= 0)).sum())
            if n == 0: continue
            zi = c[0] / depth[F[t, 0]] + c[1] / depth[F[t, 1]] + c[2] / depth[F[t, 2]]; zc = 1 / zi if zi > 1e-9 else -1e9
            if zc < Z[y, x] and (zc > 0.05 or zi <= 1e-9): found.setdefault((x, y), []).append((int(t), NAME[int(tp[t])], n, (Z[y, x] - zc) * 1000))
print(f"{argv[1]}, eye {EYE.tolist()}, {N} by {N} points a px: px where a triangle of the piece, off the px's middle, reads nearer than the skin by its plane at the middle: {len(found)}")
for (x, y), v in sorted(found.items()): print(f"  {x},{y}: " + "; ".join(f"triangle {t} ({nm}), {n} of {N * N} points, {gap:.1f} mm before the skin" for t, nm, n, gap in v[:3]))
L = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(int); n = argv[2]
page = np.abs(L(f'/tmp/mouth-proof/fardots/{n}/mask/vince_rough_cam13.3.png') - L(f'/tmp/mouth-proof/fardots/{n}/nomask/vince_rough_cam13.3.png')).max(2) > 8; dots = page & ~near; ys, xs = np.nonzero(dots); pd = set(zip(xs.tolist(), ys.tolist()))
print(f"the page's px ({n}) where the piece shows 3 px or more from this file's opening: {len(pd)}: {sorted(pd)}"); print(f"the page's among this file's: {len(pd & set(found))} of {len(pd)}; this file's that the page does not show: {len(set(found) - pd)}")
