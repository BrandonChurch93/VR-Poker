#!/usr/bin/env python3
"""depth16.py <trace json of the probe's own draw> <its png> : does a 16-bit depth explain the shell's green px? For every px in
the box of the green px, at the px's middle: the nearest front face of the head and the nearest shell triangle, their ndc depth
(the page's own places), and their depth in steps of a depth buffer of 16 and of 24 bits. The px is called 'tied at 16' when the
shell's step is no greater than the head's + 1 at 16 bits. Prints how the drawn green falls among tied and untied px."""
import sys, json, numpy as np
from PIL import Image
T = json.load(open(sys.argv[1])); a = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int); g = (a[..., 1] >= 70) & (a[..., 1] >= a[..., 0] + 35) & (a[..., 1] >= a[..., 2] + 35)
H = np.array(T['xy']).reshape(-1, 6)[:, :3]; F = np.array(T['index']).reshape(-1, 3); pr = T['other']['probe']; Q = np.array(pr['xy']).reshape(-1, 3); Fq = np.array(pr['index']).reshape(-1, 3)
ys, xs = np.nonzero(g); x0, x1, y0, y1 = xs.min() - 6, xs.max() + 7, ys.min() - 6, ys.max() + 7
def raster(V, Fx, front_only):
    Z = np.full((y1 - y0, x1 - x0), np.inf)
    A, B, C = V[Fx[:, 0]], V[Fx[:, 1]], V[Fx[:, 2]]; d = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    lo = np.minimum(np.minimum(A, B), C); hi = np.maximum(np.maximum(A, B), C)
    keep = (hi[:, 0] >= x0) & (lo[:, 0] <= x1) & (hi[:, 1] >= y0) & (lo[:, 1] <= y1) & (np.abs(d) > 1e-12)
    if front_only: keep &= d < 0
    for i in np.nonzero(keep)[0]:
        xa, xb = max(int(np.floor(lo[i, 0] - 0.5)), x0), min(int(np.ceil(hi[i, 0] - 0.5)) + 1, x1); ya, yb = max(int(np.floor(lo[i, 1] - 0.5)), y0), min(int(np.ceil(hi[i, 1] - 0.5)) + 1, y1)
        if xa >= xb or ya >= yb: continue
        X, Y = np.meshgrid(np.arange(xa, xb) + 0.5, np.arange(ya, yb) + 0.5)
        w1 = ((X - A[i, 0]) * (C[i, 1] - A[i, 1]) - (Y - A[i, 1]) * (C[i, 0] - A[i, 0])) / d[i]; w2 = ((B[i, 0] - A[i, 0]) * (Y - A[i, 1]) - (B[i, 1] - A[i, 1]) * (X - A[i, 0])) / d[i]; w0 = 1 - w1 - w2
        ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0); z = w0 * A[i, 2] + w1 * B[i, 2] + w2 * C[i, 2]
        sub = Z[ya - y0:yb - y0, xa - x0:xb - x0]; sub[ins & (z < sub)] = z[ins & (z < sub)]
    return Z
Zh = raster(H, F, True); Zs = raster(Q, Fq, False); G = g[y0:y1, x0:x1]
both = np.isfinite(Zh) & np.isfinite(Zs); gap = Zs - Zh
print('box x %d..%d y %d..%d; px with the head and the shell both under the middle: %d; of them the shell before the head: %d; green px in the box %d, of them with both: %d' % (x0, x1, y0, y1, both.sum(), (both & (gap < 0)).sum(), G.sum(), (G & both).sum()))
for name, sel in (('green', G & both), ('not green', ~G & both)):
    v = gap[sel]
    if len(v): print('  %s: %d px; the shell behind the head by ndc depth: least %.6f, p10 %.6f, median %.6f, p90 %.6f, most %.6f' % (name, len(v), v.min(), *np.percentile(v, [10, 50, 90]), v.max()))
for bits in (16, 24):
    n = 2 ** bits - 1; qh = np.floor((Zh + 1) / 2 * n); qs = np.floor((Zs + 1) / 2 * n)
    for slack in (0, 1, 2):
        tied = both & (qs - qh <= slack)
        print('  %d bits, the shell within %d step(s) of the head: %d px; green among them %d; green px not among them %d; a step is %.7f of ndc depth' % (bits, slack, tied.sum(), (tied & G).sum(), (G & both & ~tied).sum(), 2.0 / n))
