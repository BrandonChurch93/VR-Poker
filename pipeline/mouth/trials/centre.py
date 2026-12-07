#!/usr/bin/env python3
"""centre.py <trace json of the probe's own draw> <its png> <first piece row> [step 2]: a test of one cause for the shell's dotted px on rough
(4 samples a px): that the drawer takes each triangle's depth at the px's MIDDLE for all four samples of the px, and not at each sample.
For each px, at the four samples' places (x + 3/8, y + 1/8; x + 7/8, y + 3/8; x + 1/8, y + 5/8; x + 5/8, y + 7/8): the front faces of the head
and the shell's triangles that cover the sample; (a) each one's depth at the sample itself, (b) each one's own plane read at the px's middle.
A sample is the shell's when the shell is nearest. Printed: how many of the px drawn green have a shell sample by (a) and by (b), and how
many of the px NOT drawn green in the shell's box (every `step`th px) have one by (b)."""
import sys, json, numpy as np
from PIL import Image
T = json.load(open(sys.argv[1])); first = int(sys.argv[3]); step = int(sys.argv[4]) if len(sys.argv) > 4 else 2
a = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int); g = (a[..., 1] >= 70) & (a[..., 1] >= a[..., 0] + 35) & (a[..., 1] >= a[..., 2] + 35)
H = np.array(T['xy']).reshape(-1, 6)[:, :3]; F = np.array(T['index']).reshape(-1, 3)
pr = T['other']['probe']; w = len(pr['xy']) // (max(pr['index']) + 1); Q = np.array(pr['xy']).reshape(-1, w)[:, :3]; Fq = np.array(pr['index']).reshape(-1, 3)
def pre(V, Fx):
    A, B, C = V[Fx[:, 0]], V[Fx[:, 1]], V[Fx[:, 2]]; d = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    return A, B, C, d, np.minimum(np.minimum(A[:, 0], B[:, 0]), C[:, 0]), np.maximum(np.maximum(A[:, 0], B[:, 0]), C[:, 0]), np.minimum(np.minimum(A[:, 1], B[:, 1]), C[:, 1]), np.maximum(np.maximum(A[:, 1], B[:, 1]), C[:, 1])
PH, PQ = pre(H, F), pre(Q, Fq); sgn = 1 if (PH[3] > 0).sum() > (PH[3] < 0).sum() else -1
keepH = np.nonzero((PH[3] * sgn > 0))[0]
def bary(p, P, cand):
    A, B, C, d = P[0][cand], P[1][cand], P[2][cand], P[3][cand]
    with np.errstate(divide='ignore', invalid='ignore'):
        w1 = ((p[0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (p[1] - A[:, 1]) * (C[:, 0] - A[:, 0])) / d; w2 = ((B[:, 0] - A[:, 0]) * (p[1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (p[0] - A[:, 0])) / d
    return 1 - w1 - w2, w1, w2, A, B, C, d
SAMP = ((0.375, 0.125), (0.875, 0.375), (0.125, 0.625), (0.625, 0.875))
def px(x, y):
    ch = keepH[(PH[4][keepH] <= x + 1) & (PH[5][keepH] >= x) & (PH[6][keepH] <= y + 1) & (PH[7][keepH] >= y)]; cq = np.nonzero((PQ[4] <= x + 1) & (PQ[5] >= x) & (PQ[6] <= y + 1) & (PQ[7] >= y))[0]
    if not len(cq): return 0, 0
    c = (x + 0.5, y + 0.5); na = nb = 0
    hc = bary(c, PH, ch) if len(ch) else None; qc = bary(c, PQ, cq)
    zhc = hc[0] * hc[3][:, 2] + hc[1] * hc[4][:, 2] + hc[2] * hc[5][:, 2] if hc else None; zqc = qc[0] * qc[3][:, 2] + qc[1] * qc[4][:, 2] + qc[2] * qc[5][:, 2]
    for sx, sy in SAMP:
        p = (x + sx, y + sy); q = bary(p, PQ, cq); inq = (q[0] >= 0) & (q[1] >= 0) & (q[2] >= 0) & (np.abs(q[6]) > 1e-12)
        if not inq.any(): continue
        zq = (q[0] * q[3][:, 2] + q[1] * q[4][:, 2] + q[2] * q[5][:, 2])[inq]
        if hc:
            h = bary(p, PH, ch); inh = (h[0] >= 0) & (h[1] >= 0) & (h[2] >= 0)
            if inh.any():
                zh = (h[0] * h[3][:, 2] + h[1] * h[4][:, 2] + h[2] * h[5][:, 2])[inh]
                na += zq.min() < zh.min(); nb += zqc[inq].min() < zhc[inh].min(); continue
        na += 1; nb += 1
    return na, nb
ys, xs = np.nonzero(g); G = [px(x, y) for y, x in zip(ys, xs)]
print('CENTRE px drawn green: %d; with a shell sample by the depth at the sample itself: %d; by each plane read at the px\'s middle: %d (shell samples a px, by the middle: %s)' % (len(G), sum(r[0] > 0 for r in G), sum(r[1] > 0 for r in G), dict(zip(*np.unique([r[1] for r in G], return_counts=True)))))
x0, x1, y0, y1 = int(Q[:, 0].min()), int(Q[:, 0].max()), int(Q[:, 1].min()), int(Q[:, 1].max()); n = fa = fb = 0
for y in range(max(y0, 0), min(y1, a.shape[0] - 1), step):
    for x in range(max(x0, 0), min(x1, a.shape[1] - 1), step):
        if g[y, x]: continue
        r = px(x, y); n += 1; fa += r[0] > 0; fb += r[1] > 0
print('CENTRE px not drawn green in the shell\'s box (every %d px each way): %d; with a shell sample by the sample\'s own depth: %d; by the middle: %d' % (step, n, fa, fb))
