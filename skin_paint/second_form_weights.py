"""second_form_weights.py <tier> <line's row>: for the forecast of a second form (lead's B5388 (4)); a SUM's first half, no draw.
By the raster upper_lip_whole.py makes (the page's own read at rest from seat1, stick not drawn, 8 by 8 to a px): for every px
of the mouth's box, the share of the px that each point of the trial's set holds (the mean over the px's 64 parts of the point's
weight in the triangle shown there, by the triangle's place on the picture). Written to /tmp/vh/ulr/fc/<tier>.npz."""
import sys, io, json, contextlib, numpy as np
t, ly = sys.argv[1], sys.argv[2]; SET = json.load(open('/tmp/vh/ulr/upper_lip_red_set.json'))[t]['points']
ns = {}; sys.argv = ['x', t, ly]
with contextlib.redirect_stdout(io.StringIO()): exec(open('/tmp/vh/ul/upper_lip_whole.py').read(), ns)
tid = ns['tid']; T0 = ns['T0']; S = ns['S']; x0b = ns['x0b']; y0b = ns['y0b']; X = np.asarray(ns['X'], float); Y = np.asarray(ns['Y'], float)
ins = np.zeros(len(X), bool); ins[SET] = True; idx = -np.ones(len(X), int); idx[SET] = np.arange(len(SET))
H, W = tid.shape; iy, ix = np.nonzero((tid >= 0) & (tid < len(T0)) & np.isin(ns['shows'], [1, 2])); tr = T0[tid[iy, ix]]; keep = ins[tr].any(1); iy, ix, tr = iy[keep], ix[keep], tr[keep]
px = ix + 0.5; py = iy + 0.5; x0, y0, x1, y1, x2, y2 = X[tr[:, 0]], Y[tr[:, 0]], X[tr[:, 1]], Y[tr[:, 1]], X[tr[:, 2]], Y[tr[:, 2]]
d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); d = np.where(abs(d) < 1e-9, 1e-9, d)
b0 = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / d; b1 = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / d; b2 = 1 - b0 - b1
B = np.clip(np.stack([b0, b1, b2], 1), 0, 1); B /= np.maximum(B.sum(1, keepdims=True), 1e-9)
gx = (ix + x0b) // S; gy = (iy + y0b) // S; assert ((ix + x0b) % S >= 0).all()
M = np.zeros((720, 1280, len(SET)), np.float32)
for c in range(3):
    m = ins[tr[:, c]]; np.add.at(M, (gy[m], gx[m], idx[tr[m, c]]), B[m, c] / (S * S))
ys, xs = np.nonzero(M.sum(2) > 0); print(t, 'px that hold a share of the set', len(ys), 'x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), 'box offsets', x0b % S, y0b % S)
np.savez_compressed('/tmp/vh/ulr/fc/%s.npz' % t, M=M[340:400, 600:690], pts=np.array(SET), px=(X[SET] + x0b) / S, py=(Y[SET] + y0b) / S)
