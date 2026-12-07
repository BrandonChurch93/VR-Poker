#!/usr/bin/env python3
"""slope.py <trace json of the probe's own draw (trace30.mjs or depthbits.mjs)> <its png> <first piece row>: at each px of the still (its middle) where the
shell stands behind a front face of the head: the gap in depth between that face and the shell, the face's own change of depth over one px of the
picture (its slope), and gap / slope = how far sideways, in px, the face's depth runs through the whole gap. Printed apart for the px drawn green and
for the other px where the shell lies behind the head (every 3rd px of the shell's box). A rasteriser that lays a triangle's corners on a grid of
1/16 px moves a steep face's depth by its slope times up to 1/16 px (0.09 px across the diagonal)."""
import sys, json, numpy as np
from PIL import Image
T = json.load(open(sys.argv[1])); first = int(sys.argv[3])
a = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int); g = (a[..., 1] >= 70) & (a[..., 1] >= a[..., 0] + 35) & (a[..., 1] >= a[..., 2] + 35)
H = np.array(T['xy']).reshape(-1, 6)[:, :3]; F = np.array(T['index']).reshape(-1, 3)
pr = T['other']['probe']; w = len(pr['xy']) // (max(pr['index']) + 1); Q = np.array(pr['xy']).reshape(-1, w)[:, :3]; Fq = np.array(pr['index']).reshape(-1, 3)
near, far = pr['near'], pr['far']
def pre(V, Fx):
    A, B, C = V[Fx[:, 0]], V[Fx[:, 1]], V[Fx[:, 2]]; d = (B[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (C[:, 0] - A[:, 0])
    with np.errstate(divide='ignore', invalid='ignore'):
        sx = ((B[:, 2] - A[:, 2]) * (C[:, 1] - A[:, 1]) - (C[:, 2] - A[:, 2]) * (B[:, 1] - A[:, 1])) / d; sy = ((C[:, 2] - A[:, 2]) * (B[:, 0] - A[:, 0]) - (B[:, 2] - A[:, 2]) * (C[:, 0] - A[:, 0])) / d
    return A, B, C, d, np.minimum(np.minimum(A[:, 0], B[:, 0]), C[:, 0]), np.maximum(np.maximum(A[:, 0], B[:, 0]), C[:, 0]), np.minimum(np.minimum(A[:, 1], B[:, 1]), C[:, 1]), np.maximum(np.maximum(A[:, 1], B[:, 1]), C[:, 1]), np.hypot(sx, sy)
PH, PQ = pre(H, F), pre(Q, Fq)
def at(p, P, cand):
    A, B, C, d = P[0][cand], P[1][cand], P[2][cand], P[3][cand]
    with np.errstate(divide='ignore', invalid='ignore'):
        w1 = ((p[0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (p[1] - A[:, 1]) * (C[:, 0] - A[:, 0])) / d; w2 = ((B[:, 0] - A[:, 0]) * (p[1] - A[:, 1]) - (B[:, 1] - A[:, 1]) * (p[0] - A[:, 0])) / d
    w0 = 1 - w1 - w2; ins = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (np.abs(d) > 1e-12)
    return [(int(cand[i]), float(w0[i] * A[i, 2] + w1[i] * B[i, 2] + w2[i] * C[i, 2]), float(d[i])) for i in np.nonzero(ins)[0]]
# which way a front face's picture turns: the sign most of the head's rows have
sgn = 1 if (PH[3] > 0).sum() > (PH[3] < 0).sum() else -1
def mm(zndc_gap, z):  # ndc depth to mm along the view at ndc depth z
    zn = 2 * near * far / (far + near - z * (far - near)); return zndc_gap * (far - near) * zn * zn / (2 * near * far) * 1000
def one(x, y):
    p = (x + 0.5, y + 0.5)
    ch = np.nonzero((PH[4] <= p[0]) & (PH[5] >= p[0]) & (PH[6] <= p[1]) & (PH[7] >= p[1]))[0]; cq = np.nonzero((PQ[4] <= p[0]) & (PQ[5] >= p[0]) & (PQ[6] <= p[1]) & (PQ[7] >= p[1]))[0]
    hh = sorted([h for h in at(p, PH, ch) if h[2] * sgn > 0], key=lambda t: t[1]); ss = sorted(at(p, PQ, cq), key=lambda t: t[1])
    if not hh or not ss or ss[0][1] <= hh[0][1]: return None
    gap = ss[0][1] - hh[0][1]; sl = float(PH[8][hh[0][0]]); return gap, sl, gap / sl if sl > 0 else np.inf, mm(gap, hh[0][1]), mm(sl, hh[0][1]), hh[0][0]
def say(name, rows):
    if not rows: print(name, 'no px'); return
    r = np.array([x[:5] for x in rows]); q = lambda c: np.percentile(r[:, c], [10, 50, 90]).round(3).tolist()
    print('%s: %d px; gap mm (p10, p50, p90) %s; the face\'s slope, mm of depth over one px %s; gap / slope in px %s; px with gap / slope under 1/16 px: %d, under 0.25 px: %d, under 1 px: %d' % (name, len(r), q(3), q(4), q(2), int((r[:, 2] < 1 / 16).sum()), int((r[:, 2] < 0.25).sum()), int((r[:, 2] < 1).sum())))
ys, xs = np.nonzero(g); G = [one(x, y) for y, x in zip(ys, xs)]; say('SLOPE green px with the shell behind a front face at the px\'s middle', [r for r in G if r]); print('  green px where the middle has no such pair:', sum(r is None for r in G))
x0, x1, y0, y1 = int(Q[:, 0].min()), int(Q[:, 0].max()), int(Q[:, 1].min()), int(Q[:, 1].max()); O = []
for y in range(max(y0, 0), min(y1, a.shape[0] - 1), 3):
    for x in range(max(x0, 0), min(x1, a.shape[1] - 1), 3):
        if g[y, x]: continue
        r = one(x, y)
        if r and r[5] >= first: O.append(r)
say('SLOPE px not green where the shell lies behind a front face of the piece (every 3rd px of the shell\'s box)', O)
if O:
    r = np.array([x[:5] for x in O]); print('  of those not green: gap / slope under 1/16 px: %d of %d; under 0.25 px: %d' % (int((r[:, 2] < 1 / 16).sum()), len(r), int((r[:, 2] < 0.25).sum())))
